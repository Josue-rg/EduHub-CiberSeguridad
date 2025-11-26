import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import {
  useNavigation,
  useRoute,
  CommonActions,
} from "@react-navigation/native";
import axios from "axios";
import { API_URL } from "../services/apiService";

const submitCourseReview = async (
  courseId,
  studentId,
  rating,
  comment,
  score
) => {
  try {
    const response = await axios.post(`${API_URL}/course-reviews`, {
      courseId,
      studentId,
      rating,
      comment,
    });
    return response.data;
  } catch (error) {
    console.error("Error submitting review:", error);
    throw error;
  }
};

export default function CourseReviews() {
  const navigation = useNavigation();
  const route = useRoute();
  const { courseContentList, score, studentId } = route.params;
  const [rating, setRating] = useState(0);
  const [lastTapTime, setLastTapTime] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStarPress = (star) => {
    const currentTime = new Date().getTime();
    const DOUBLE_TAP_DELAY = 300; // 300ms para considerar doble toque

    if (star === 1 && currentTime - lastTapTime < DOUBLE_TAP_DELAY) {
      setRating(0);
    } else {
      setRating(star);
    }
    setLastTapTime(currentTime);
  };

  const handleSubmitReview = async () => {
    if (rating < 0 || rating > 5) {
      Alert.alert("Error", "Por favor selecciona una calificación del 0 al 5.");
      return;
    }

    if (comment.trim() === "") {
      Alert.alert("Error", "El comentario es obligatorio.");
      return;
    }

    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const courseId = courseContentList[0].course.id;

      // Enviar la reseña
      await submitCourseReview(courseId, studentId, rating, comment);

      // Marcar el curso como completado
      try {
        const response = await axios.put(
          `${API_URL}/students/${studentId}/courses/${courseId}/complete`
        );
      } catch (error) {
        let errorMessage = "Error al marcar el curso como completado";
        if (error.response) {
          if (error.response.status === 500) {
            errorMessage = "Error en el servidor. Por favor, intenta más tarde";
          }
        }
        Alert.alert("Error", errorMessage);
        return;
      }

      if (score >= 80) {
        navigation.navigate("CourseCompletionCertificate", {
          courseContentList,
          studentId,
        });
      } else {
        navigation.navigate("HomePage", {
          refreshLists: true,
          studentId,
        });
      }
    } catch (error) {
      console.error("Error al enviar la reseña:", error);
      let errorMessage = "Error al enviar la reseña";

      if (error.response) {
        if (error.response.status === 404) {
          errorMessage = "No se encontró el curso o el estudiante";
        } else if (error.response.status === 500) {
          errorMessage = "Error en el servidor. Por favor, intenta más tarde";
        }
      }

      Alert.alert("Error", errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isEligibleForCertificate = parseFloat(score) >= 80;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Por ultimo, Podrias calificar la calidad del cruso!
      </Text>

      <Image
        source={{
          uri: `data:image/jpeg;base64,${courseContentList[0].course.img}`,
        }}
        style={styles.image}
      />
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => handleStarPress(star)}
            style={styles.starButton}
          >
            <Text style={styles.star}>{star <= rating ? "★" : "☆"}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={styles.input}
        placeholder="Comentarios sobre el curso..."
        value={comment}
        onChangeText={setComment}
        multiline
      />

      <TouchableOpacity
        style={[
          styles.submitButton,
          (comment.trim() === "" || isSubmitting) && styles.disabledButton,
        ]}
        onPress={handleSubmitReview}
        disabled={comment.trim() === "" || isSubmitting}
      >
        {isSubmitting ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#fff" />
            <Text style={styles.buttonText}>Enviando...</Text>
          </View>
        ) : (
          <Text style={styles.buttonText}>
            {isEligibleForCertificate ? "Ver Certificado" : "Ir al Inicio"}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  text: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: "center",
  },
  image: {
    width: 150,
    height: 150,
    alignSelf: "center",
    marginBottom: 20,
    borderRadius: 15,
  },
  starsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20,
  },
  star: {
    fontSize: 40,
    marginBottom: 20,
    margin: 5,
    color: "#FFD700",
  },
  input: {
    height: 100,
    borderColor: "#ccc",
    borderWidth: 1,
    padding: 10,
    marginBottom: 20,
    textAlignVertical: "top",
  },
  submitButton: {
    backgroundColor: "#180A2E",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  disabledButton: {
    backgroundColor: "#ccc",
    opacity: 0.7,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  starButton: {
    padding: 5,
  },
  clearButton: {
    backgroundColor: "#FF6B6B",
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
    marginBottom: 20,
  },
  clearButtonText: {
    color: "white",
    textAlign: "center",
    fontWeight: "bold",
  },
});
