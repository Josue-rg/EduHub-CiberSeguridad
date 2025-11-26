import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_URL } from "../services/apiService";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Image,
  TextInput,
} from "react-native";
const URL_ALL_COURSES = `${API_URL}/courses/available`;

const arrayBufferToBase64 = (buffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

export default function AllCoursesScreen({ route, navigation }) {
  const { courseId, studentId } = route.params;
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get(URL_ALL_COURSES);

        if (!response.data || response.data.length === 0) {
          setCourses([]);
          setFilteredCourses([]);
          setLoading(false);
          return;
        }

        const activeCourses = response.data.filter(
          (course) => !course.finished
        );

        const enrichedCourses = await Promise.all(
          activeCourses.map(async (course) => {
            try {
              const [photoResponse, instructorResponse] = await Promise.all([
                axios
                  .get(`${API_URL}/courses/${course.id}/photo`, {
                    responseType: "arraybuffer",
                  })
                  .catch(() => null),
                axios
                  .get(`${API_URL}/courses/${course.id}/instructor`)
                  .catch(() => ({
                    data: { name: "Instructor no disponible" },
                  })),
              ]);

              let coursePhotoUrl = "https://via.placeholder.com/300";
              if (photoResponse && photoResponse.data) {
                const base64 = arrayBufferToBase64(photoResponse.data);
                coursePhotoUrl = `data:image/jpeg;base64,${base64}`;
              }

              let instructorName = "Instructor no disponible";
              if (instructorResponse && instructorResponse.data) {
                instructorName =
                  instructorResponse.data.name || "Instructor no disponible";
              }

              return {
                ...course,
                coursePhoto: coursePhotoUrl,
                instructorName: instructorName,
              };
            } catch (error) {
              console.error(`Error procesando curso ${course.id}:`, error);
              return {
                ...course,
                coursePhoto: "https://via.placeholder.com/300",
                instructorName: "Instructor no disponible",
              };
            }
          })
        );

        const sortedCourses = enrichedCourses.sort((a, b) =>
          a.title.localeCompare(b.title)
        );
        setCourses(sortedCourses);
        setFilteredCourses(sortedCourses);
        setError(null);
      } catch (error) {
        console.error("Error fetching courses:", error);
        setError("No se pudieron cargar los cursos. Intente nuevamente.");
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredCourses(courses);
    } else {
      const filtered = courses.filter((course) =>
        course.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredCourses(filtered);
    }
  }, [searchQuery, courses]);

  const renderCourseItem = ({ item }) => (
    <TouchableOpacity
      style={styles.courseCard}
      onPress={() =>
        navigation.navigate("CourseDetail", {
          courseId: item.id,
          studentId: studentId,
        })
      }
    >
      {/* Foto principal del curso */}
      <Image
        source={{ uri: item.coursePhoto }}
        style={styles.courseImage}
        resizeMode="cover"
      />

      <View style={styles.courseInfo}>
        <Text style={styles.courseTitle}>{item.title}</Text>
        <Text style={styles.coursePrice}>
          Precio: ${item.price || "No disponible"}
        </Text>
        <Text style={styles.instructorName}>
          Instructor: {item.instructorName}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="black" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Todos los Cursos</Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar curso..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#666"
        />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#74659f" style={styles.loader} />
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => {
              setLoading(true);
              setError(null);
              useEffect(() => {}, []); // Esto disparará el efecto nuevamente
            }}
          >
            <Text style={styles.retryButtonText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      ) : filteredCourses.length === 0 ? (
        <Text style={styles.noCoursesText}>
          {searchQuery
            ? "No se encontraron cursos con ese nombre"
            : "No hay cursos disponibles"}
        </Text>
      ) : (
        <FlatList
          data={filteredCourses}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderCourseItem}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#74659f",
    paddingVertical: 15,
    paddingHorizontal: 15,
  },
  headerTitle: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    paddingBottom: 60,
  },
  courseCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    margin: 10,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  courseImage: {
    width: "100%",
    height: 180,
  },
  courseInfo: {
    padding: 15,
  },
  courseTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 5,
    color: "#333",
  },
  coursePrice: {
    fontSize: 16,
    fontWeight: "600",
    color: "#74659f",
    marginBottom: 5,
  },
  instructorName: {
    fontSize: 14,
    color: "#666",
    fontStyle: "italic",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    color: "#ff4444",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#74659f",
    padding: 10,
    borderRadius: 5,
  },
  retryButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  noCoursesText: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 18,
    color: "#465171",
  },
  searchContainer: {
    padding: 10,
    backgroundColor: "#f5f5f5",
  },
  searchInput: {
    backgroundColor: "white",
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    fontSize: 16,
  },
});
