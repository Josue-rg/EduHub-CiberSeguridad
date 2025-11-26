import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from "react-native";
import { Video } from "expo-av";

export default function ChapterContentScreen({ route, navigation }) {
  const { chapter, courseId, studentId } = route.params;
  const [video, setVideo] = useState(null);
  const [isCompleted, setIsCompleted] = useState(chapter.completed || false);

  useEffect(() => {
    if (chapter.videoUrl) {
      setVideo(chapter.videoUrl);
    }
  }, [chapter.videoUrl]);

  const handleComplete = async () => {
    try {
      const response = await fetch(
        `http://localhost:8080/courseContents/${chapter.id}/complete`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ completed: true }),
        }
      );

      if (response.ok) {
        setIsCompleted(true);

        // Actualizar el progreso del estudiante en el curso
        await fetch(
          `http://localhost:8080/students/${studentId}/courses/${courseId}/updateProgress`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              completedChapterId: chapter.id,
            }),
          }
        );

        // Volver a la pantalla anterior y forzar una actualización
        navigation.navigate("CourseContent", {
          course: { id: courseId },
          studentId: studentId,
          updateTimestamp: new Date().getTime(), // Esto forzará una actualización
        });
      }
    } catch (error) {
      console.error("Error al marcar el capítulo como completado:", error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="black" />

      <Text style={styles.title}>
        Sección {chapter.sectionNumber} - Capítulo {chapter.chapterNumber}
      </Text>
      <Text style={styles.description}>{chapter.description}</Text>

      {video && (
        <View style={styles.videoContainer}>
          <Video
            source={{ uri: video }}
            style={styles.video}
            useNativeControls
            resizeMode="contain"
          />
        </View>
      )}

      {!isCompleted && (
        <TouchableOpacity
          style={styles.completeButton}
          onPress={handleComplete}
        >
          <Text style={styles.completeButtonText}>Marcar como Completado</Text>
        </TouchableOpacity>
      )}

      {isCompleted && (
        <View style={styles.completedContainer}>
          <Text style={styles.completedText}>✓ Capítulo Completado</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#180A2E",
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: "#666",
    marginBottom: 20,
  },
  videoContainer: {
    width: "100%",
    aspectRatio: 16 / 9,
    marginBottom: 20,
  },
  video: {
    width: "100%",
    height: "100%",
  },
  completeButton: {
    backgroundColor: "#180A2E",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  completeButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  completedContainer: {
    backgroundColor: "#e8f5e9",
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    alignItems: "center",
  },
  completedText: {
    color: "#4caf50",
    fontSize: 16,
    fontWeight: "bold",
  },
});
