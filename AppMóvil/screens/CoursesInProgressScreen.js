import React, { useState, useEffect } from "react";
import { API_URL } from "../services/apiService";
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Dimensions,
} from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";

const { width } = Dimensions.get("window");

export default function CoursesInProgressScreen({ navigation }) {
  const [courseProgess, setCoursesProgess] = useState([]);
  const [studentId, setStudentId] = useState(null);

  // Recupera el studentId almacenado en el dispositivo
  useEffect(() => {
    const fetchStudentId = async () => {
      const storedStudentId = await AsyncStorage.getItem("studentId");
      if (storedStudentId) {
        setStudentId(storedStudentId);
      }
    };

    fetchStudentId();
  }, []);

  const fetchCourses = async () => {
    if (!studentId) return;

    const URL_COURSES_STUDENT = `${API_URL}/students/${studentId}/courses`;
    try {
      const response = await axios.get(URL_COURSES_STUDENT);
      const courseSummaries = response.data;

      // Se recorre la lista de cursos y se obtienen los datos completos de cada curso
      const courseDetailsPromises = courseSummaries.map(async (course) => {
        const fullCourse = await axios.get(
          `${API_URL}/courses/${course.courseId}`
        );
        return {
          ...fullCourse.data,
          completed: course.completed,
        };
      });

      const fullCourses = await Promise.all(courseDetailsPromises);

      // Se filtran los cursos que:
      // 1. No están finalizados (finished = false)
      // 2. No están completados (completed = false)
      const coursesInProgress = fullCourses.filter(
        (course) => !course.finished && !course.completed
      );

      setCoursesProgess(coursesInProgress);
    } catch (error) {
      console.error("Error fetching courses:", error);
    }
  };

  // Actualizar cursos cuando la pantalla recibe el foco
  useFocusEffect(
    React.useCallback(() => {
      fetchCourses();
    }, [studentId])
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="black" />

      <Text style={styles.headerTitle}>Continúa capacitándote</Text>

      {courseProgess.length === 0 ? (
        <Text style={styles.noCoursesText}>
          No hay cursos cursando actualmente
        </Text>
      ) : (
        <FlatList
          data={courseProgess}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.courseCard}
              onPress={() =>
                navigation.navigate("CourseContent", {
                  course: item,
                  studentId: studentId,
                })
              }
            >
              <Image
                source={{ uri: `data:image/jpeg;base64,${item.img}` }}
                style={styles.courseImage}
              />
              <Text style={styles.courseTitle}>{item.title}</Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.courseList}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white", padding: 20 },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#180A2E",
    marginBottom: 20,
    textAlign: "center",
  },
  courseList: { paddingBottom: 20 },
  noCoursesText: {
    fontSize: 18,
    color: "gray",
    textAlign: "center",
    marginTop: 50,
  },
  courseCard: {
    backgroundColor: "#465171",
    borderRadius: 10,
    marginBottom: 15,
    paddingBottom: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  courseImage: {
    width: width * 0.8,
    height: 150,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  courseTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 5,
    paddingHorizontal: 10,
  },
  progressBarContainer: {
    width: "80%",
    height: 10,
    backgroundColor: "#ccc",
    borderRadius: 5,
    marginTop: 5,
  },
  progressBar: { height: "100%", backgroundColor: "#AA39AD", borderRadius: 5 },
  progressText: { color: "white", fontSize: 14, marginTop: 5 },
});
