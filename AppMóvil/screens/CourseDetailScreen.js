import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_URL } from "../services/apiService";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

export default function CourseDetailScreen({ route, navigation }) {
  const { courseId, studentId } = route.params;
  const [courseReviews, setCourseReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [course, setCourse] = useState(null);
  const [studentCourses, setStudentCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [buttonText, setButtonText] = useState("Comprar Curso");
  const [studentNames, setStudentNames] = useState({});
  const [enrolledStudents, setEnrolledStudents] = useState(0);

  useEffect(() => {
    const fetchEnrolledStudents = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/students/courses/${courseId}`
        );
        const enrolledCount = response.data ? response.data.length : 0;
        setEnrolledStudents(enrolledCount);

        // Verificar si el curso está lleno
        if (course && enrolledCount >= course.cupo) {
          Alert.alert(
            "Curso Lleno",
            "Lo sentimos, este curso ha alcanzado su cupo máximo.",
            [
              {
                text: "OK",
                onPress: () => navigation.popToTop(),
              },
            ]
          );
        }
      } catch (error) {
        console.error("Error fetching enrolled students:", error);
        setEnrolledStudents(0);
      }
    };

    fetchEnrolledStudents();
  }, [courseId, course]);

  useEffect(() => {
    const fetchCourseReviews = async () => {
      try {
        const response = await axios.get(`${API_URL}/course-reviews/all`);
        // Verificar si response.data existe y es un array
        const reviews = Array.isArray(response.data) ? response.data : [];
        const reviewsForThisCourse = reviews.filter(
          (review) => review.courseId === courseId
        );
        setCourseReviews(reviewsForThisCourse);

        // Obtener los nombres de los estudiantes
        const studentIds = reviewsForThisCourse.map(
          (review) => review.studentId
        );
        const uniqueStudentIds = [...new Set(studentIds)];

        const names = {};
        for (const id of uniqueStudentIds) {
          try {
            const userResponse = await axios.get(`${API_URL}/users/${id}`);
            names[id] = userResponse.data.name;
          } catch (error) {
            console.error(`Error fetching student name for ID ${id}:`, error);
            names[id] = "Estudiante";
          }
        }
        setStudentNames(names);

        if (reviewsForThisCourse.length > 0) {
          const total = reviewsForThisCourse.reduce(
            (sum, review) => sum + review.rating,
            0
          );
          const average = total / reviewsForThisCourse.length;
          setAverageRating(average);
        } else {
          setAverageRating(0);
        }
      } catch (error) {
        console.error("Error fetching course reviews:", error);
        setCourseReviews([]);
        setAverageRating(0);
      }
    };

    fetchCourseReviews();
  }, [courseId]);

  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        const response = await axios.get(`${API_URL}/courses/${courseId}`);
        setCourse(response.data);
        setLoading(false);
      } catch (error) {
        setError("Error fetching course details");
        setLoading(false);
        console.error("Error fetching course details:", error);
      }
    };

    const fetchStudentCourses = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/students/${studentId}/courses`
        );
        setStudentCourses(response.data);
      } catch (error) {
        setError("Error fetching student courses");
        console.error("Error fetching student courses:", error);
      }
    };

    fetchCourseDetails();
    fetchStudentCourses();
  }, [courseId, studentId]);

  useEffect(() => {
    const courseRecord = studentCourses.find(
      (course) => course.courseId === courseId
    );

    if (courseRecord) {
      if (courseRecord.completed === false) {
        setButtonText("Curso comprado");
      } else if (courseRecord.completed === true) {
        setButtonText("Curso finalizado");
      }
    } else {
      setButtonText("Comprar Curso");
    }
  }, [studentCourses, courseId]);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Cargando...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  const courseImage = course.img
    ? { uri: `${API_URL}/courses/${course.id}/photo` }
    : require("../assets/images/eduhub.jpeg");

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      {/* Imagen del curso */}
      <Image source={courseImage} style={styles.courseImage} />

      {/* Título del curso */}
      <Text style={styles.title}>{course.title}</Text>

      {/* Instructor */}
      <Text style={styles.instructor}>
        Curso Impartido por: {course.instructor.name}
      </Text>

      <View style={styles.ratingContainer}>
        <View style={styles.stars}>
          {[...Array(5)].map((_, index) => (
            <Ionicons
              key={index}
              name={index < Math.round(averageRating) ? "star" : "star-outline"}
              size={20}
              color="gold"
            />
          ))}
        </View>
      </View>

      {/* Descripción */}
      <Text style={styles.description}>
        Descripción del Curso: {course.description}
      </Text>

      {/* Duración */}
      <Text style={styles.duration}>
        Duración: {course.dateStart} - {course.dateEnd}
      </Text>

      {/* Precio */}
      <Text style={styles.price}>${course.price} MXN</Text>

      {/* Cupo */}
      <View style={styles.capacityContainer}>
        <Text style={styles.capacityText}>
          Cupo: {enrolledStudents}/{course.cupo} ""
        </Text>
        {enrolledStudents >= course.cupo && (
          <Text style={styles.fullCapacityText}>¡Cupo lleno!</Text>
        )}
      </View>

      {/* Botón para comprar */}
      <TouchableOpacity
        style={[
          styles.buyButton,
          (buttonText !== "Comprar Curso" || enrolledStudents >= course.cupo) &&
            styles.disabledButton,
        ]}
        onPress={() => {
          if (
            buttonText !== "Comprar Curso" ||
            enrolledStudents >= course.cupo
          ) {
            return;
          }
          navigation.navigate("Payment", { course, studentId: studentId });
        }}
        disabled={
          buttonText !== "Comprar Curso" || enrolledStudents >= course.cupo
        }
      >
        <Text style={styles.buyButtonText}>
          {enrolledStudents >= course.cupo ? "Cupo Lleno" : buttonText}
        </Text>
      </TouchableOpacity>

      {/* Sección de comentarios */}
      <View style={{ width: "100%", marginTop: 30 }}>
        <Text style={styles.sectionTitle}>Comentarios: </Text>

        {courseReviews.length > 0 ? (
          <>
            {courseReviews.map((review, index) => (
              <View key={index} style={styles.moduleCard}>
                <Text style={styles.studentName}>
                  {studentNames[review.studentId]}:
                </Text>
                <View style={styles.stars}>
                  {[...Array(5)].map((_, i) => (
                    <Ionicons
                      key={i}
                      name={i < review.rating ? "star" : "star-outline"}
                      size={16}
                      color="gold"
                    />
                  ))}
                </View>
                <Text style={styles.moduleDescription}>{review.comment}</Text>
              </View>
            ))}
          </>
        ) : (
          <View style={styles.noReviewsContainer}>
            <Text style={styles.noReviewsText}>
              Este curso aún no tiene comentarios. ¡Sé el primero en compartir
              tu experiencia!
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

// Estilos
const styles = StyleSheet.create({
  container: { padding: 20, alignItems: "center", paddingBottom: 80 },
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
  },
  instructor: {
    fontSize: 16,
    color: "#65739F",
    fontStyle: "italic",
    marginBottom: 10,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  stars: { flexDirection: "row", marginRight: 5 },
  ratingText: { fontSize: 14, color: "#465171" },
  description: {
    fontSize: 16,
    color: "#333",
    marginVertical: 10,
    textAlign: "center",
  },
  duration: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#AA39AD",
    marginBottom: 10,
  },
  price: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#674274",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#180A2E",
    marginVertical: 10,
  },
  moduleCard: {
    backgroundColor: "#F3F3F3",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    width: "100%",
  },
  moduleTitle: { fontSize: 16, fontWeight: "bold", color: "#180A2E" },
  moduleDescription: { fontSize: 14, color: "#65739F" },
  buyButton: {
    width: width * 0.9, // 90% del ancho de la pantalla
    maxWidth: 400, // No más de 400px para evitar que sea demasiado grande
    height: 40, // Altura fija para mantener consistencia
    backgroundColor: "#180A2E",
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center", // Centra el texto dentro del botón
    alignSelf: "center", // Asegura que el botón esté centrado en la pantalla
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  buyButtonText: { color: "white", fontSize: 16, fontWeight: "bold" },
  errorText: { fontSize: 18, color: "red", marginTop: 20 },
  averageRating: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#AA39AD",
    marginRight: 10,
  },
  noReviewsContainer: {
    padding: 20,
    backgroundColor: "#F3F3F3",
    borderRadius: 8,
    alignItems: "center",
  },
  noReviewsText: {
    fontSize: 16,
    color: "#65739F",
    textAlign: "center",
  },
  disabledButton: {
    backgroundColor: "#ccc",
    opacity: 0.7,
  },
  studentName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#180A2E",
    marginBottom: 5,
  },
  capacityContainer: {
    marginBottom: 20,
    alignItems: "center",
  },
  capacityText: {
    fontSize: 16,
    color: "#65739F",
    marginBottom: 5,
  },
  fullCapacityText: {
    fontSize: 14,
    color: "#FF0000",
    fontWeight: "bold",
  },
});
