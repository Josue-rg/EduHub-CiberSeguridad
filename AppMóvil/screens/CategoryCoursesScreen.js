import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Dimensions,
  ActivityIndicator,
  Modal,
} from "react-native";
import axios from "axios";
import { API_URL } from "../services/apiService";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

const arrayBufferToBase64 = (buffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

export default function CategoryCoursesScreen({ route, navigation }) {
  const { courseId, studentId } = route.params;
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [allCourses, setAllCourses] = useState([]);

  useEffect(() => {
    const fetchCoursesByCategory = async () => {
      try {
        // Primero obtenemos todas las categorías disponibles
        const categoriesResponse = await axios.get(
          `${API_URL}/categoryCourses`
        );
        const availableCategories = categoriesResponse.data;

        // Luego obtenemos los cursos para cada categoría
        const categoriesData = await Promise.all(
          availableCategories.map(async (category) => {
            try {
              const response = await axios.get(
                `${API_URL}/courses/category/${category.id}`
              );

              const enrichedCourses = await Promise.all(
                response.data
                  .filter((course) => !course.finished)
                  .map(async (course) => {
                    try {
                      const [photoResponse, enrolledResponse] =
                        await Promise.all([
                          axios.get(`${API_URL}/courses/${course.id}/photo`, {
                            responseType: "arraybuffer",
                          }),
                          axios
                            .get(`${API_URL}/students/courses/${course.id}`)
                            .catch(() => ({ data: [] })),
                        ]);

                      let coursePhotoUrl = "https://via.placeholder.com/300";
                      if (photoResponse.data) {
                        const base64 = arrayBufferToBase64(photoResponse.data);
                        coursePhotoUrl = `data:image/jpeg;base64,${base64}`;
                      }

                      const enrolledCount = enrolledResponse.data
                        ? enrolledResponse.data.length
                        : 0;
                      const isFull = enrolledCount >= course.cupo;

                      return {
                        ...course,
                        image: coursePhotoUrl,
                        isFull: isFull,
                        enrolledCount: enrolledCount,
                      };
                    } catch (error) {
                      console.error(
                        `Error obteniendo foto del curso ${course.id}:`,
                        error
                      );
                      return {
                        ...course,
                        image: "https://via.placeholder.com/300",
                        isFull: false,
                        enrolledCount: 0,
                      };
                    }
                  })
              );

              // Filtrar cursos llenos
              const availableCourses = enrichedCourses.filter(
                (course) => !course.isFull
              );

              return {
                id: category.id.toString(),
                title: category.name,
                courses: availableCourses,
              };
            } catch (error) {
              console.error(
                `Error obteniendo cursos para categoría ${category.id}:`,
                error
              );
              return {
                id: category.id.toString(),
                title: category.name,
                courses: [],
              };
            }
          })
        );

        // Filtramos solo las categorías que tienen cursos
        const categoriesWithCourses = categoriesData.filter(
          (category) => category.courses.length > 0
        );
        setCategories(categoriesWithCourses);

        // Guardar todos los cursos en un solo array para el filtrado
        const allCoursesArray = categoriesWithCourses.flatMap((category) =>
          category.courses.map((course) => ({
            ...course,
            categoryId: category.id,
            categoryName: category.title,
          }))
        );
        setAllCourses(allCoursesArray);

        setError(null);
      } catch (error) {
        console.error("Error general:", error);
        setError("No se pudieron cargar los cursos. Intente nuevamente.");
      } finally {
        setLoading(false);
      }
    };

    fetchCoursesByCategory();
  }, []);

  // Filtrar cursos según la categoría seleccionada
  const filteredCourses = selectedCategory
    ? allCourses.filter((course) => course.categoryId === selectedCategory.id)
    : allCourses;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#74659f" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            setLoading(true);
            setError(null);
            useEffect(() => {}, []);
          }}
        >
          <Text style={styles.retryButtonText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="black" />

      {/* Encabezado */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Categorías</Text>
      </View>

      {/* Selector de categoría */}
      <TouchableOpacity
        style={styles.dropdownButton}
        onPress={() => setShowDropdown(!showDropdown)}
      >
        <Text style={styles.dropdownButtonText}>
          {selectedCategory ? selectedCategory.title : "Todas las categorías"}
        </Text>
        <Ionicons
          name={showDropdown ? "chevron-up" : "chevron-down"}
          size={24}
          color="#180A2E"
        />
      </TouchableOpacity>

      {/* Modal de selección de categoría */}
      <Modal
        visible={showDropdown}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowDropdown(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowDropdown(false)}
        >
          <View style={styles.modalContent}>
            <TouchableOpacity
              style={styles.dropdownItem}
              onPress={() => {
                setSelectedCategory(null);
                setShowDropdown(false);
              }}
            >
              <Text style={styles.dropdownItemText}>Todas las categorías</Text>
            </TouchableOpacity>

            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={styles.dropdownItem}
                onPress={() => {
                  setSelectedCategory(category);
                  setShowDropdown(false);
                }}
              >
                <Text style={styles.dropdownItemText}>{category.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      <ScrollView showsVerticalScrollIndicator={false}>
        {selectedCategory ? (
          // Mostrar cursos de la categoría seleccionada
          <View style={styles.categoryContainer}>
            <Text style={styles.categoryTitle}>{selectedCategory.title}</Text>
            {filteredCourses.length > 0 ? (
              <FlatList
                data={filteredCourses}
                horizontal
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.courseCard}
                    onPress={() =>
                      navigation.navigate("CourseDetail", {
                        courseId: item.id,
                        studentId: studentId,
                      })
                    }
                  >
                    <Image
                      source={{ uri: item.image }}
                      style={styles.courseImage}
                    />
                    <Text style={styles.courseTitle}>{item.title}</Text>
                  </TouchableOpacity>
                )}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.courseList}
              />
            ) : (
              <Text style={styles.noCoursesText}>
                No hay cursos en esta categoría
              </Text>
            )}
          </View>
        ) : (
          // Mostrar todas las categorías
          categories.map((category) => (
            <View key={category.id} style={styles.categoryContainer}>
              <Text style={styles.categoryTitle}>{category.title}</Text>
              {category.courses.length > 0 ? (
                <FlatList
                  data={category.courses}
                  horizontal
                  keyExtractor={(item) => item.id.toString()}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.courseCard}
                      onPress={() =>
                        navigation.navigate("CourseDetail", {
                          courseId: item.id,
                          studentId: studentId,
                        })
                      }
                    >
                      <Image
                        source={{ uri: item.image }}
                        style={styles.courseImage}
                      />
                      <Text style={styles.courseTitle}>{item.title}</Text>
                    </TouchableOpacity>
                  )}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.courseList}
                />
              ) : (
                <Text style={styles.noCoursesText}>
                  No hay cursos en esta categoría
                </Text>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" , marginBottom: 60},
  header: {
    alignItems: "center",
    backgroundColor: "#74659f",
    paddingVertical: 15,
    paddingHorizontal: 15,
  },
  headerTitle: {
    color: "white",
    fontSize: 22,
    fontWeight: "bold",
    marginLeft: 10,
  },
  dropdownButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F3F3F3",
    padding: 15,
    marginHorizontal: 20,
    marginVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  dropdownButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#180A2E",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 20,
    width: "80%",
    maxHeight: "80%",
  },
  dropdownItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  dropdownItemText: {
    fontSize: 16,
    color: "#180A2E",
  },
  categoryContainer: { marginBottom: 20},
  categoryTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#180A2E",
    marginHorizontal: 20,
    marginBottom: 10,
  },
  courseList: { paddingLeft: 20 },
  courseCard: {
    width: width * 0.4,
    backgroundColor: "#465171",
    borderRadius: 10,
    marginRight: 15,
    overflow: "hidden",
  },
  courseImage: {
    width: "100%",
    height: 120,
    resizeMode: "cover",
  },
  courseTitle: {
    color: "white",
    fontSize: 14,
    fontWeight: "bold",
    padding: 10,
    textAlign: "center",
  },
  noCoursesText: {
    color: "#65739F",
    fontSize: 16,
    textAlign: "center",
    marginVertical: 20,
    fontStyle: "italic",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    color: "red",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#74659f",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  retryButtonText: {
    color: "white",
    fontWeight: "bold",
  },
});
