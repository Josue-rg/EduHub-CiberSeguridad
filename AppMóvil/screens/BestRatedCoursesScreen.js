//Aun no, se haria lo mismo que con el de cursos destacados

import React from "react";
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
} from "react-native";
import Icon from "react-native-vector-icons/FontAwesome";

const { width } = Dimensions.get("window");

const topRatedCourses = [
  {
    id: "1",
    title: "Informática",
    courses: [
      {
        id: "101",
        title: "React Native desde Cero",
        image: require("../assets/images/course1.png"),
        instructor: "Carlos Pérez",
        rating: 4.8,
      },
      {
        id: "102",
        title: "Spring Boot para Backend",
        image: require("../assets/images/course2.jpg"),
        instructor: "María López",
        rating: 4.9,
      },
    ],
  },
  {
    id: "2",
    title: "Finanzas",
    courses: [
      {
        id: "201",
        title: "Inversiones Inteligentes",
        image: require("../assets/images/course4.jpg"),
        instructor: "Juan Ramírez",
        rating: 4.7,
      },
    ],
  },
];

const renderStars = (rating) => {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 !== 0;
  return (
    <View style={styles.starContainer}>
      {[...Array(fullStars)].map((_, index) => (
        <Icon key={index} name="star" size={16} color="#FFD700" />
      ))}
      {halfStar && <Icon name="star-half" size={16} color="#FFD700" />}
    </View>
  );
};

export default function BestRatedCoursesScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#180A2E" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Cursos Mejor Calificados</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        {topRatedCourses.map((category) => (
          <View key={category.id} style={styles.categoryContainer}>
            <Text style={styles.categoryTitle}>{category.title}</Text>
            <FlatList
              data={category.courses}
              horizontal
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.courseCard}
                  onPress={() => navigation.navigate("CourseDetail", { courseId: item.id })}
                >
                  <Image source={item.image} style={styles.courseImage} />
                  <Text style={styles.courseTitle}>{item.title}</Text>
                  <Text style={styles.instructorName}>{item.instructor}</Text>
                  {renderStars(item.rating)}
                </TouchableOpacity>
              )}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.courseList}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },
  header: {
    backgroundColor: "#74659f",
    paddingVertical: 15,
    alignItems: "center",
  },
  headerTitle: {
    color: "white",
    fontSize: 22,
    fontWeight: "bold",
  },
  categoryContainer: { marginBottom: 20 },
  categoryTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#180A2E",
    marginHorizontal: 20,
    marginBottom: 10,
  },
  courseList: { paddingLeft: 20 },
  courseCard: {
    width: width * 0.5,
    backgroundColor: "#465171",
    borderRadius: 10,
    marginRight: 15,
    padding: 10,
    alignItems: "center",
  },
  courseImage: {
    width: "100%",
    height: 100,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  courseTitle: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 5,
  },
  instructorName: {
    color: "#ccc",
    fontSize: 12,
    textAlign: "center",
    marginTop: 2,
  },
  starContainer: {
    flexDirection: "row",
    marginTop: 5,
  },
});
