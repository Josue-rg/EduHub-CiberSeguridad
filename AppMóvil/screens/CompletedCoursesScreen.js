import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  BackHandler,
  Alert,
  FlatList,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { API_URL } from "../services/apiService";

export default function CompletedCoursesScreen({ route }) {
  const { courseContentList, studentId, courseId } = route.params;
  const navigation = useNavigation();
  const [expandedSections, setExpandedSections] = useState({});
  const [processedSummary, setProcessedSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState(
    "Cargando resultados..."
  );
  const [score, setScore] = useState(0);
  const [error, setError] = useState(null);

  // Memoizar el cálculo del puntaje
  const calculateScore = useCallback((answers) => {
    if (!answers || answers.length === 0) return 0;
    const respuestasCorrectas = answers.filter(
      (answer) => answer?.selectedAnswer?.correct
    ).length;
    return Math.round((respuestasCorrectas / answers.length) * 100);
  }, []);

  // Combinar las llamadas a la API
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setLoadingMessage("Obteniendo tus resultados...");

      // Obtener todas las respuestas del estudiante
      const answersResponse = await axios.get(
        `${API_URL}/api/student-answers/student/${studentId}/course/${courseId}`
      );

      const studentAnswers = Array.isArray(answersResponse.data)
        ? answersResponse.data
        : [];

      // Obtener todas las preguntas de todas las secciones
      const questionsPromises = courseContentList.map((content) =>
        axios.get(`${API_URL}/questions/with-answers/${content.id}`)
      );

      const questionsResponses = await Promise.all(questionsPromises);
      const allQuestions = questionsResponses.flatMap((response) =>
        Array.isArray(response.data) ? response.data : []
      );

      // Calcular puntaje
      const calculatedScore = calculateScore(studentAnswers);
      setScore(calculatedScore);
      setLoading(false);

      // Procesar detalles
      setLoadingDetails(true);
      const questionsMap = new Map(allQuestions.map((q) => [q.id, q]));

      const summary = courseContentList.map((content) => {
        const sectionAnswers = studentAnswers.filter(
          (sa) =>
            sa?.sectionNumber === content.sectionNumber &&
            sa?.chapterNumber === content.chapterNumber
        );

        const sectionSummary = sectionAnswers
          .map((answer) => {
            if (!answer?.question || !answer?.selectedAnswer) return null;

            // Obtener la pregunta completa con sus respuestas
            const question = questionsMap.get(answer.question.id);

            if (!question) return null;

            // Encontrar la respuesta correcta
            const correctAnswer = question.answers.find((a) => a.correct);
            if (!correctAnswer) return null;

            return {
              questionId: answer.question.id,
              questionText: answer.question.questionText,
              selectedAnswerId: answer.selectedAnswer.id,
              selectedAnswer: answer.selectedAnswer.answerText,
              correctAnswerId: correctAnswer.id,
              correctAnswer: correctAnswer.answerText,
              isCorrect: answer.selectedAnswer.correct,
            };
          })
          .filter(Boolean);

        // Eliminar duplicados usando Set
        const uniqueQuestions = new Set();
        const uniqueSectionSummary = sectionSummary.filter((item) => {
          const isDuplicate = uniqueQuestions.has(item.questionId);
          uniqueQuestions.add(item.questionId);
          return !isDuplicate;
        });

        return {
          sectionNumber: content.sectionNumber,
          chapterNumber: content.chapterNumber,
          sectionSummary: uniqueSectionSummary,
        };
      });

      setProcessedSummary(summary);
      console.log("Summary", summary);
      console.log("Student Answers", summary[0].sectionSummary);
      // Recorrer el summary para remover duplicados en sectionSummary

      setLoadingDetails(false);
    } catch (error) {
      console.error("Error al cargar los resultados:", error);
      setError(
        "Error al cargar los resultados. Por favor, intenta nuevamente."
      );
      Alert.alert(
        "Error",
        "No se pudieron cargar los resultados. Por favor, intenta nuevamente."
      );
    } finally {
      setLoading(false);
      setLoadingDetails(false);
    }
  }, [studentId, courseId, courseContentList, calculateScore]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const backAction = async () => {
      try {
        // Borrar progreso
        await axios.delete(
          `${API_URL}/api/progress/student/${studentId}/course/${courseId}`
        );
        // Borrar respuestas
        await axios.delete(
          `${API_URL}/api/student-answers/student/${studentId}/course/${courseId}`
        );
        navigation.pop();
      } catch (error) {
        console.error("Error al borrar el progreso:", error);
        navigation.pop();
      }
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [navigation, studentId, courseId]);

  const handleContinue = useCallback(async () => {
    try {
      if (score < 80) {
        await Promise.all([
          axios.delete(
            `${API_URL}/api/progress/student/${studentId}/course/${courseId}`
          ),
          axios.delete(
            `${API_URL}/api/student-answers/student/${studentId}/course/${courseId}`
          ),
        ]);
        navigation.popToTop();
      } else {
        await axios.put(
          `${API_URL}/api/progress/student/${studentId}/course/${courseId}/complete`,
          { completed: true }
        );
        navigation.navigate("CourseReviews", {
          score,
          courseContentList,
          studentId,
        });
      }
    } catch (error) {
      console.error("Error al manejar la continuación:", error);
      Alert.alert(
        "Error",
        "Hubo un problema al actualizar el estado del curso. Por favor, intenta nuevamente."
      );
      navigation.pop();
    }
  }, [score, studentId, courseId, navigation, courseContentList]);

  const toggleSection = useCallback((sectionIndex) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionIndex]: !prev[sectionIndex],
    }));
  }, []);

  // Memoizar el renderizado de cada sección
  const renderSection = useCallback(
    ({ item: section, index: sectionIndex }) => (
      <View style={styles.sectionContainer}>
        <TouchableOpacity
          style={styles.sectionHeader}
          onPress={() => toggleSection(sectionIndex)}
        >
          <Text style={styles.sectionTitle}>
            Sección {section.sectionNumber} - Capítulo {section.chapterNumber}
          </Text>
          <Ionicons
            name={
              expandedSections[sectionIndex] ? "chevron-up" : "chevron-down"
            }
            size={24}
            color="#180A2E"
          />
        </TouchableOpacity>

        {expandedSections[sectionIndex] && (
          <View style={styles.sectionContent}>
            {/* Renderizado de cada pregunta y sus respuestas del summary */}
            {section.sectionSummary.map((item, questionIndex) => (
              <View key={questionIndex} style={styles.questionSummary}>
                <Text style={styles.questionText}>{item.questionText}</Text>
                <View
                  style={[
                    styles.answerContainer,
                    item.isCorrect
                      ? styles.correctAnswer
                      : styles.incorrectAnswer,
                  ]}
                >
                  <Text style={styles.answerLabel}>Tu respuesta:</Text>
                  <Text style={styles.answerText}>{item.selectedAnswer}</Text>
                  {!item.isCorrect && (
                    <>
                      <Text style={styles.answerLabel}>
                        Respuesta correcta:
                      </Text>
                      <Text style={styles.correctAnswerText}>
                        {item.correctAnswer}
                      </Text>
                    </>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    ),
    [expandedSections, toggleSection]
  );

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchData}>
          <Text style={styles.retryButtonText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#180A2E" />
        <Text style={styles.loadingText}>{loadingMessage}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Text style={styles.scoreText}>Puntuación: {score}%</Text>

        {score < 80 ? (
          <Text style={styles.messageText}>
            No alcanzaste el puntaje mínimo requerido (80%). Por favor revisa el
            material y vuelve a intentarlo.
          </Text>
        ) : (
          <Text style={styles.messageText}>
            ¡Felicidades! Has completado el curso con éxito.
          </Text>
        )}

        {loadingDetails ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#180A2E" />
            <Text style={styles.loadingText}>Cargando detalles...</Text>
          </View>
        ) : (
          <FlatList
            data={processedSummary}
            renderItem={renderSection}
            keyExtractor={(_, index) => index.toString()}
            scrollEnabled={false}
          />
        )}
      </ScrollView>

      <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
        <Text style={styles.continueButtonText}>Continuar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollView: {
    flex: 1,
  },
  scoreText: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 16,
    color: "#180A2E",
  },
  messageText: {
    fontSize: 16,
    textAlign: "center",
    marginHorizontal: 16,
    marginBottom: 16,
    color: "#666",
  },
  sectionContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 8,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#180A2E",
  },
  sectionContent: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  questionSummary: {
    marginBottom: 16,
  },
  questionText: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#180A2E",
  },
  answerContainer: {
    padding: 12,
    borderRadius: 8,
  },
  correctAnswer: {
    backgroundColor: "#E8F5E9",
  },
  incorrectAnswer: {
    backgroundColor: "#FFEBEE",
  },
  answerLabel: {
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 4,
    color: "#666",
  },
  answerText: {
    fontSize: 14,
    marginBottom: 8,
    color: "#180A2E",
  },
  correctAnswerText: {
    fontSize: 14,
    color: "#4CAF50",
    fontWeight: "bold",
  },
  continueButton: {
    backgroundColor: "#180A2E",
    padding: 16,
    borderRadius: 8,
    marginBottom: 120,
    margin: 16,
    alignItems: "center",
  },
  continueButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  loadingContainer: {
    padding: 16,
    alignItems: "center",
  },
  loadingText: {
    marginTop: 8,
    color: "#666",
  },
  errorText: {
    color: "red",
    textAlign: "center",
    margin: 16,
  },
  retryButton: {
    backgroundColor: "#180A2E",
    padding: 16,
    borderRadius: 8,
    margin: 16,
    alignItems: "center",
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
