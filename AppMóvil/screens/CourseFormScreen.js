import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import axios from "axios";
import { API_URL } from "../services/apiService";
import { Video, Audio } from "expo-av";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";

export default function CourseFormScreen({ route, navigation }) {
  const { courseId, studentId } = route.params;
  const [courseContentList, setCourseContentList] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [allQuestions, setAllQuestions] = useState([]);
  const [videoError, setVideoError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const videoRef = useRef(null);
  const [currentChapter, setCurrentChapter] = useState(0);
  const [currentSection, setCurrentSection] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isVideoLoading, setIsVideoLoading] = useState(true);
  const [hasSavedAnswers, setHasSavedAnswers] = useState(false);
  const [isAnswering, setIsAnswering] = useState(false);
  const [isNextButtonDisabled, setIsNextButtonDisabled] = useState(false);

  // Configurar el header sin botón de regreso y deshabilitar gestos
  useEffect(() => {
    navigation.setOptions({
      headerLeft: () => null,
      gestureEnabled: false,
      headerBackVisible: false,
      headerBackTitleVisible: false,
      headerBackButtonMenuEnabled: false,
    });
  }, [navigation]);

  // Configurar el modo de audio al montar el componente
  useEffect(() => {
    const setupAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });
      } catch (error) {}
    };

    setupAudio();
  }, []);

  useEffect(() => {
    fetchCourseContent();
    loadSavedAnswers();
  }, []);

  const fetchCourseContent = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_URL}/courseContents/course/${courseId}`
      );

      if (response.data.length > 0) {
        setCourseContentList(response.data);
        try {
          const progressResponse = await axios.get(
            `${API_URL}/api/progress/student/${studentId}/course/${courseId}`
          );

          if (progressResponse.data) {
            const progress = progressResponse.data;
            const savedIndex = response.data.findIndex(
              (content) =>
                content.sectionNumber === progress.currentSection &&
                content.chapterNumber === progress.currentChapter
            );

            if (savedIndex !== -1) {
              // Avanzar al siguiente capítulo si existe
              const nextIndex = savedIndex + 1;
              if (nextIndex < response.data.length) {
                setCurrentIndex(nextIndex);
                fetchQuestions(response.data[nextIndex].id);
              } else {
                // Si no hay más capítulos, mostrar el último
                setCurrentIndex(savedIndex);
                fetchQuestions(response.data[savedIndex].id);
              }
            } else {
              setCurrentIndex(0);
              fetchQuestions(response.data[0].id);
            }
          } else {
            setCurrentIndex(0);
            fetchQuestions(response.data[0].id);
          }
        } catch (error) {
          setCurrentIndex(0);
          fetchQuestions(response.data[0].id);
        }
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const loadSavedAnswers = async () => {
    try {
      // Verificar si hay progreso guardado
      const progressData = await AsyncStorage.getItem(
        `course_progress_${courseId}_${studentId}`
      );

      if (!progressData) {
        // Si no hay progreso guardado, no cargar respuestas
        setSelectedAnswers([]);
        setHasSavedAnswers(false);
        return;
      }

      const savedAnswers = await AsyncStorage.getItem(
        `answers_${courseId}_${studentId}`
      );
      if (savedAnswers) {
        const parsedAnswers = JSON.parse(savedAnswers);
        setSelectedAnswers(parsedAnswers);

        // Verificar si hay respuestas para el índice actual
        const currentAnswers = parsedAnswers[currentIndex] || {};
        const hasAnswersForCurrentIndex =
          Object.keys(currentAnswers).length > 0;
        setHasSavedAnswers(hasAnswersForCurrentIndex);
      } else {
        setSelectedAnswers([]);
        setHasSavedAnswers(false);
      }
    } catch (error) {
      setSelectedAnswers([]);
      setHasSavedAnswers(false);
    }
  };

  const saveAnswersToStorage = async (answers) => {
    try {
      await AsyncStorage.setItem(
        `answers_${courseId}_${studentId}`,
        JSON.stringify(answers)
      );
    } catch (error) {}
  };

  const handleBackPress = async () => {
    try {
      const progressData = {
        currentIndex,
        courseId,
        studentId,
        timestamp: new Date().toISOString(),
      };

      await AsyncStorage.setItem(
        `course_progress_${courseId}_${studentId}`,
        JSON.stringify(progressData)
      );

      navigation.goBack();
    } catch (error) {
      console.error("Error al guardar el progreso:", error);
      navigation.goBack();
    }
  };

  const saveProgress = async () => {
    if (isSaving || isFinalizing || hasSavedAnswers) return;

    try {
      setIsSaving(true);
      const currentContent = courseContentList[currentIndex];
      const studentAnswers = questions
        .filter((question) => selectedAnswers[currentIndex]?.[question.id])
        .map((question) => ({
          student: { id: studentId },
          course: { id: courseId },
          question: { id: question.id },
          selectedAnswer: { id: selectedAnswers[currentIndex][question.id] },
          sectionNumber: currentContent.sectionNumber,
          chapterNumber: currentContent.chapterNumber,
        }));

      if (studentAnswers.length > 0) {
        await axios.post(
          `${API_URL}/api/student-answers/batch`,
          studentAnswers
        );
      }
      const totalChapters = courseContentList.length;
      const completedChapters = currentIndex + 1;
      const progress = Math.round((completedChapters / totalChapters) * 100);

      const progressData = {
        student: { id: studentId },
        course: { id: courseId },
        currentSection: currentContent.sectionNumber,
        currentChapter: currentContent.chapterNumber,
        progressPercentage: progress,
        isCompleted: completedChapters === totalChapters,
      };

      await axios.post(`${API_URL}/api/progress`, progressData);

      const courseResponse = await axios.get(`${API_URL}/courses/${courseId}`);
      const courseData = courseResponse.data;

      navigation.navigate("CourseContent", {
        course: {
          ...courseData,
          progress: progress,
          completedSections: completedChapters,
          totalSections: totalChapters,
        },
        studentId: studentId,
      });
    } catch (error) {
      console.error("Error al guardar el progreso:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const fetchQuestions = async (contentId) => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_URL}/questions/with-answers/${contentId}`
      );
      const questionsWithContentId = response.data.map((question) => {
        const shuffledAnswers = shuffleArray(question.answers);
        return {
          ...question,
          contentId: contentId,
          answers: shuffledAnswers,
        };
      });

      setQuestions(questionsWithContentId);
      setAllQuestions((prevQuestions) => [
        ...prevQuestions,
        ...questionsWithContentId,
      ]);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const shuffleArray = (array) => {
    let shuffledArray = [...array];
    for (let i = shuffledArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledArray[i], shuffledArray[j]] = [
        shuffledArray[j],
        shuffledArray[i],
      ];
    }
    return shuffledArray;
  };

  const selectAnswer = async (questionId, answerId) => {
    if (isAnswering) return;

    try {
      setIsAnswering(true);
      setSelectedAnswers((prev) => {
        const updatedAnswers = [...prev];
        updatedAnswers[currentIndex] = {
          ...updatedAnswers[currentIndex],
          [questionId]: answerId,
        };
        saveAnswersToStorage(updatedAnswers);
        return updatedAnswers;
      });
    } finally {
      setIsAnswering(false);
    }
  };

  const goToNextChapter = async () => {
    if (isSaving || isFinalizing || isNextButtonDisabled) {
      return;
    }

    try {
      setIsNextButtonDisabled(true);
      // Validar que todas las preguntas hayan sido respondidas
      const currentAnswers = selectedAnswers[currentIndex] || {};
      const allQuestionsAnswered = questions.every(
        (question) => currentAnswers[question.id]
      );

      if (!allQuestionsAnswered) {
        Alert.alert(
          "Respuestas incompletas",
          "Por favor, responde todas las preguntas antes de continuar al siguiente capítulo.",
          [{ text: "OK" }]
        );
        return;
      }

      setIsSaving(true);
      const currentContent = courseContentList[currentIndex];

      // Preparar las respuestas del estudiante
      const studentAnswers = questions
        .filter((question) => selectedAnswers[currentIndex]?.[question.id])
        .map((question) => ({
          student: { id: studentId },
          course: { id: courseId },
          question: { id: question.id },
          selectedAnswer: { id: selectedAnswers[currentIndex][question.id] },
          sectionNumber: currentContent.sectionNumber,
          chapterNumber: currentContent.chapterNumber,
        }));

      // Enviar respuestas y actualizar progreso en paralelo
      const [progressResponse] = await Promise.all([
        axios.post(`${API_URL}/api/progress`, {
          student: { id: studentId },
          course: { id: courseId },
          currentSection: currentContent.sectionNumber,
          currentChapter: currentContent.chapterNumber,
          progressPercentage: Math.round(
            ((currentIndex + 1) / courseContentList.length) * 100
          ),
          isCompleted: false,
        }),
        ...(studentAnswers.length > 0
          ? [axios.post(`${API_URL}/api/student-answers/batch`, studentAnswers)]
          : []),
      ]);

      if (currentIndex < courseContentList.length - 1) {
        const nextIndex = currentIndex + 1;
        setCurrentIndex(nextIndex);
        await fetchQuestions(courseContentList[nextIndex].id);
      } else {
        setIsFinalizing(true);
        navigation.navigate("CompletedCoursesScreen", {
          courseContentList,
          studentId,
          courseId,
        });
      }
    } catch (error) {
      console.error("Error al avanzar al siguiente capítulo:", error);
    } finally {
      setIsSaving(false);
      setIsNextButtonDisabled(false);
    }
  };

  const renderVideo = () => {
    const videoUrl = courseContentList[currentIndex]?.videoUrl;

    if (!videoUrl) {
      return (
        <View style={styles.videoPlaceholder}>
          <Text>No hay video disponible</Text>
        </View>
      );
    }

    const fileName = videoUrl.split("/").pop();
    const fullVideoUrl = `${API_URL}/videos/${fileName}`;

    return (
      <View>
        <Video
          ref={videoRef}
          source={{ uri: fullVideoUrl }}
          style={styles.video}
          useNativeControls
          resizeMode="contain"
          shouldPlay={false}
          isMuted={false}
          volume={1.0}
          onError={(error) => {
            setVideoError(true);
          }}
        />

        {videoError && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>
              Error al cargar el video. Por favor, inténtalo de nuevo más tarde.
            </Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => {
                setVideoError(false);
              }}
            >
              <Text style={styles.retryButtonText}>Reintentar</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />
    );
  }

  return (
    <ScrollView style={styles.container}>
      {courseContentList.length > 0 && (
        <View>
          <Text style={styles.title}>
            Sección {courseContentList[currentIndex].sectionNumber} - Capítulo{" "}
            {courseContentList[currentIndex].chapterNumber}
          </Text>

          {renderVideo()}

          <Text style={styles.description}>
            {courseContentList[currentIndex].description}
          </Text>
          {questions.map((question) => (
            <View key={question.id} style={styles.questionContainer}>
              <Text style={styles.questionText}>{question.questionText}</Text>
              {question.answers.map((answer) => (
                <TouchableOpacity
                  key={answer.id}
                  style={[
                    styles.answerButton,
                    selectedAnswers[currentIndex]?.[question.id] ===
                      answer.id && styles.selectedAnswer,
                    (isAnswering || hasSavedAnswers) && styles.disabledButton,
                  ]}
                  onPress={() =>
                    !hasSavedAnswers && selectAnswer(question.id, answer.id)
                  }
                  disabled={isAnswering || hasSavedAnswers}
                >
                  <Text style={styles.answerText}>{answer.answerText}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[
                styles.saveButton,
                (isSaving || isFinalizing || hasSavedAnswers) &&
                  styles.disabledButton,
              ]}
              onPress={saveProgress}
              disabled={isSaving || isFinalizing || hasSavedAnswers}
            >
              <Text style={styles.saveButtonText}>
                {isSaving ? "Guardando..." : "Guardar Progreso"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.nextButton,
                (isSaving || isFinalizing || isNextButtonDisabled) &&
                  styles.disabledButton,
              ]}
              onPress={goToNextChapter}
              disabled={isSaving || isFinalizing || isNextButtonDisabled}
            >
              <Text style={styles.nextButtonText}>
                {isFinalizing
                  ? "Finalizando curso..."
                  : currentIndex < courseContentList.length - 1
                  ? "Siguiente Capítulo"
                  : "Finalizar Curso"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  video: {
    width: "100%",
    height: 200,
    backgroundColor: "#f0f0f0",
  },
  videoPlaceholder: {
    width: "100%",
    height: 200,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    marginBottom: 10,
  },
  questionContainer: {
    marginBottom: 15,
    padding: 10,
    backgroundColor: "#f8f9fa",
    borderRadius: 5,
  },
  questionText: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },
  answerButton: {
    padding: 10,
    backgroundColor: "#e9ecef",
    borderRadius: 5,
    marginBottom: 5,
  },
  selectedAnswer: {
    backgroundColor: "#cce5ff",
    borderColor: "#b8daff",
    borderWidth: 1,
  },
  answerText: {
    fontSize: 14,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    marginBottom: 100,
    paddingHorizontal: 10,
  },
  saveButton: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
    alignItems: "center",
  },
  saveButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  nextButton: {
    backgroundColor: "#180A2E",
    padding: 15,
    borderRadius: 8,
    flex: 1,
    marginLeft: 10,
    alignItems: "center",
  },
  nextButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    padding: 10,
    backgroundColor: "#ffebee",
    borderRadius: 5,
    marginBottom: 10,
  },
  errorText: {
    color: "#d32f2f",
    textAlign: "center",
    marginBottom: 10,
  },
  retryButton: {
    backgroundColor: "#d32f2f",
    padding: 10,
    borderRadius: 5,
    alignSelf: "center",
    marginTop: 5,
  },
  retryButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  disabledButton: {
    opacity: 0.5,
    backgroundColor: "#cccccc",
  },
});
