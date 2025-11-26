import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  BackHandler,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { API_URL } from "../services/apiService.js";
import axios from "axios";

export const getCourseProgress = async (studentId, courseId) => {
  try {
    const response = await fetch(
      `${API_URL}/students/${studentId}/courses/${courseId}/progress`
    );

    if (!response.ok) {
      throw new Error("Error al cargar el progreso del curso");
    }

    const progressData = await response.json();
    return progressData;
  } catch (error) {
    return null;
  }
};

export const calculateSectionProgress = (sections, completedSections) => {
  if (!sections || sections.length === 0) return null;

  const currentSectionIndex = Math.min(
    completedSections || 0,
    sections.length - 1
  );
  const currentSection = sections[currentSectionIndex];

  if (!currentSection) return null;

  return {
    sectionNumber: currentSection.number,
    totalSections: sections.length,
    currentSectionIndex: currentSectionIndex + 1,
    progressPercentage: Math.round(
      ((currentSectionIndex + 1) / sections.length) * 100
    ),
  };
};

const calculateProgress = (completedSections, totalSections) => {
  if (!totalSections || totalSections === 0) {
    return 0;
  }
  const progress = (completedSections / totalSections) * 100;
  return Number(progress.toFixed(2));
};

export default function CourseContentScreen({ route, navigation }) {
  const { course, studentId } = route.params;

  const [sections, setSections] = useState([]);
  const [progress, setProgress] = useState(0);
  const [completedSections, setCompletedSections] = useState(0);
  const [currentSection, setCurrentSection] = useState(null);
  const [sectionProgress, setSectionProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    navigation.setOptions({
      title: "Contenido del Curso",
      headerLeft: () => null,
    });
  }, [navigation]);

  useEffect(() => {
    const backAction = () => {
      navigation.popToTop();
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [navigation]);

  useEffect(() => {
    const fetchCourseProgress = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/api/progress/student/${studentId}/course/${course?.id}`
        );

        if (response.data) {
          const progressData = response.data;

          // Calcular el porcentaje basado en las secciones completadas
          const totalSections = sections.length;
          const currentSectionNumber = progressData.currentSection;
          // Las secciones completadas son las anteriores a la sección actual
          const completedSectionsCount = currentSectionNumber - 1;
          const progressPercentage = calculateProgress(
            completedSectionsCount,
            totalSections
          );

          setProgress(progressPercentage);
          setCompletedSections(completedSectionsCount);

          // Encontrar la sección actual
          const currentSectionData = sections.find(
            (section) => section.number === currentSectionNumber
          );
          setCurrentSection(currentSectionData);

          // Calcular el progreso de la sección actual
          if (currentSectionData?.chapters?.length > 0) {
            const sectionProgress = calculateProgress(
              progressData.currentChapter,
              currentSectionData.chapters.length
            );
            setSectionProgress(sectionProgress);
          } else {
            setSectionProgress(0);
          }
        }
      } catch (error) {
        setProgress(0);
        setCompletedSections(0);
        setCurrentSection(null);
        setSectionProgress(0);
      }
    };

    const fetchSections = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(
          `${API_URL}/courseContents/course/${course?.id}`
        );

        if (response.data && response.data.length > 0) {
          // Agrupar por sección
          const sectionsMap = new Map();
          response.data.forEach((content) => {
            if (!sectionsMap.has(content.sectionNumber)) {
              sectionsMap.set(content.sectionNumber, {
                number: content.sectionNumber,
                chapters: [],
              });
            }
            sectionsMap.get(content.sectionNumber).chapters.push(content);
          });

          const sectionsArray = Array.from(sectionsMap.values());
          setSections(sectionsArray);

          // Después de cargar las secciones, actualizar el progreso
          await fetchCourseProgress();
        }
      } catch (error) {
        setSections([]);
      } finally {
        setIsLoading(false);
      }
    };

    if (course?.id) {
      fetchSections();
    }
  }, [course?.id, studentId]);

  useEffect(() => {
    const calculateProgress = () => {
      if (!sections || sections.length === 0) return;

      // Contar secciones completadas
      const completed = sections.filter(
        (section) => section.status === "completed"
      ).length;
      setCompletedSections(completed);

      // Calcular porcentaje
      const percentage = (completed / sections.length) * 100;
      setProgress(Math.round(percentage));
    };

    calculateProgress();
  }, [sections]);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text>Cargando contenido del curso...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="black" />

      {course?.img && (
        <Image
          source={{ uri: `data:image/jpeg;base64,${course.img}` }}
          style={styles.courseImage}
        />
      )}

      <Text style={styles.title}>{course?.title}</Text>

      <View style={styles.progressContainer}>
        <Text style={styles.progressText}>
          Progreso general: {progress}% ({completedSections} de{" "}
          {sections.length} secciones)
        </Text>
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${progress}%` }]} />
        </View>
      </View>

      <View style={styles.sectionsContainer}>
        {sections.map((section, index) => {
          const isCompleted = index < completedSections;
          const isCurrent = index === completedSections;

          return (
            <View key={section.number} style={styles.sectionItem}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  Sección {section.number}
                </Text>
                {isCompleted ? (
                  <Text style={styles.completedText}>Completada</Text>
                ) : isCurrent ? (
                  <Text style={styles.currentText}>Sección faltante</Text>
                ) : (
                  <Text style={styles.pendingText}>Pendiente</Text>
                )}
              </View>
              <View style={styles.progressBarContainer}>
                <View
                  style={[
                    styles.progressBar,
                    {
                      width: isCompleted
                        ? "100%"
                        : isCurrent
                        ? `${sectionProgress}%`
                        : "0%",
                      backgroundColor: isCompleted
                        ? "#4CAF50"
                        : isCurrent
                        ? "#AA39AD"
                        : "#E0E0E0",
                    },
                  ]}
                />
              </View>
            </View>
          );
        })}
      </View>

      <TouchableOpacity
        style={styles.quizButton}
        onPress={() =>
          navigation.navigate("CourseFormScreen", {
            courseId: course.id,
            studentId,
          })
        }
      >
        <Text style={styles.quizButtonText}>Iniciar Cuestionario</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    padding: 20,
  },
  courseImage: {
    width: "100%",
    height: 200,
    borderRadius: 10,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#180A2E",
    textAlign: "center",
    marginBottom: 20,
  },
  progressContainer: {
    marginBottom: 30,
  },
  progressText: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 10,
    color: "#180A2E",
  },
  progressBarContainer: {
    width: "100%",
    height: 10,
    backgroundColor: "#ccc",
    borderRadius: 5,
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#AA39AD",
    borderRadius: 5,
  },
  quizButton: {
    backgroundColor: "#180A2E",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 120,
  },
  quizButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  sectionsContainer: {
    marginBottom: 30,
  },
  sectionItem: {
    marginBottom: 15,
    padding: 15,
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#180A2E",
  },
  completedText: {
    color: "#4CAF50",
    fontWeight: "bold",
  },
  currentText: {
    color: "#AA39AD",
    fontWeight: "bold",
  },
  pendingText: {
    color: "#757575",
  },
});
