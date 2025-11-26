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
  const [finishedCourses, setFinishedCourses] = useState([]);
  const [courseProgess, setCoursesProgess] = useState([]);
  const [studentId, setStudentId] = useState(null);

  const fetchFinishedCourses = async () => {
    if (!studentId) return;

    try {
      const [allCoursesRes, studentCoursesRes] = await Promise.all([
        axios.get(`${API_URL}/courses/all`),
        axios.get(`${API_URL}/students/${studentId}/courses`),
      ]);

      const allCourses = allCoursesRes.data;
      const studentCourses = studentCoursesRes.data;

      // Obtener cursos expirados que el estudiante haya comprado
      const finishedByDate = allCourses.filter(
        (course) => course.finished === true
      );
      const studentCourseIds = studentCourses.map((sc) => sc.courseId);
      const expiredCourses = finishedByDate.filter((course) =>
        studentCourseIds.includes(course.id)
      );

      // Obtener cursos completados por el estudiante
      const completedCourses = studentCourses
        .filter((sc) => sc.completed === true)
        .map((sc) => sc.courseId);

      // Obtener detalles de todos los cursos relevantes
      const courseDetails = await Promise.all(
        [
          ...new Set([...expiredCourses.map((c) => c.id), ...completedCourses]),
        ].map(async (courseId) => {
          const res = await axios.get(`${API_URL}/courses/${courseId}`);
          return {
            ...res.data,
            isCompleted: completedCourses.includes(courseId),
            isExpired: expiredCourses.some((c) => c.id === courseId),
          };
        })
      );

      setFinishedCourses(courseDetails);
    } catch (error) {
      console.error("Error fetching finished courses:", error);
    }
  };

  useEffect(() => {
    const fetchStudentId = async () => {
      const storedStudentId = await AsyncStorage.getItem("studentId");
      if (storedStudentId) {
        setStudentId(storedStudentId);
      }
    };

    fetchStudentId();
  }, []);

  // Actualizar cursos cuando la pantalla recibe el foco
  useFocusEffect(
    React.useCallback(() => {
      fetchFinishedCourses();
    }, [studentId])
  );

  useEffect(() => {
    if (studentId) {
      const fetchCourses = async () => {
        const URL_COURSES_STUDENT = `${API_URL}/students/${studentId}/courses`;
        try {
          const response = await axios.get(URL_COURSES_STUDENT);
          const courseSummaries = response.data;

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
          setCoursesProgess(fullCourses);
        } catch (error) {
          console.error("Error fetching courses:", error);
        }
      };

      fetchCourses();
    }
  }, [studentId]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="black" />

      <Text style={[styles.headerTitle, { marginTop: 30 }]}>
        Cursos Finalizados
      </Text>

      {finishedCourses.length === 0 ? (
        <Text style={styles.noCoursesText}>No hay cursos finalizados</Text>
      ) : (
        <FlatList
          data={finishedCourses}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.courseCard}>
              <Image
                source={{ uri: `data:image/jpeg;base64,${item.img}` }}
                style={styles.courseImage}
              />
              <Text style={styles.courseTitle}>{item.title}</Text>
              <Text style={styles.courseStatus}>
                {item.isCompleted ? "✅ Completado" : "⏰ Expirado"}
              </Text>
            </View>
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
  courseStatus: {
    color: "#fff",
    fontSize: 14,
    marginTop: 5,
    fontStyle: "italic",
  },
});
