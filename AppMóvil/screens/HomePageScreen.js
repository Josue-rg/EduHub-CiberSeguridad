import React, { useState, useEffect } from "react";
import axios from "axios"; 
import { API_URL } from "../services/apiService";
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

const { width } = Dimensions.get("window");

const URL_RATING_COURSES = `${API_URL}/courses/top`;

export default function HomePageScreen({ route ,  navigation }) {
  const studentId = route?.params?.studentId;
  const [courses, setCourses] = useState([]);


  useEffect(() => {
    const fetchTopCourses = async () => {
      try {
        const response = await axios.get(URL_RATING_COURSES);
        const data = response.data;
        setCourses(data);
      } catch (error) {
        console.error("Error fetching top courses:", error);
      }
    };

    fetchTopCourses();
  }, []);

  const navigateToDetails = (courseId, studentId) => {
    navigation.navigate("CourseDetail", { courseId: courseId , studentId: studentId});
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="black" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
          <Image source={require("../assets/images/menu.png")} style={styles.menuIcon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>EduHub</Text>
        <Image source={require("../assets/images/eduhub.jpeg")} style={styles.profileIcon} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Image
          source={require("../assets/images/banner.webp")}
          style={styles.banner}
        />
        
        <Text style={styles.sectionTitle}>Cursos Destacados</Text>
        <FlatList
          data={courses}
          horizontal
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.courseCard}
              onPress={() => navigation.navigate("CourseDetail",{courseId: item.id, studentId:studentId})}
            >
              <Image
                source={{ uri: `${API_URL}/courses/${item.id}/photo` }}
                style={styles.courseImage}
              />
              <Text style={styles.courseTitle}>{item.title}</Text>
            </TouchableOpacity>
          )}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.courseList}
        />

        <View style={styles.extraSections}>
          <TouchableOpacity
            style={styles.extraCard}
            onPress={() => navigation.navigate("CategoryCourses", {studentId:studentId})}
          >
            <Text style={styles.extraText}>Explorar Categorías</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
          style={styles.exploreButton}
          onPress={() => navigation.navigate("AllCourses", {studentId:studentId})}
        >
          <Text style={styles.exploreButtonText}>Explorar Más Cursos</Text>
        </TouchableOpacity>

        </View>

      </ScrollView>
    </View>
  );
}




const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },


  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#74659f",
    paddingHorizontal: 15,
    paddingVertical: 15,
    paddingTop: StatusBar.currentHeight || 15,
  },
  menuButton: {
    padding: 10,
    minWidth: 50, 
  },
  menuIcon: {
    width: 30,
    height: 30,
  },
  headerTitle: {
    flex: 1,
    color: "white",
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
  },
  profileIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    alignSelf: "center", 
  },


  banner: { width: "100%", height: 200, resizeMode: "cover", marginBottom: 20 },


  sectionTitle: {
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
    paddingBottom: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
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
    paddingHorizontal: 5,
  },

  extraSections: { marginHorizontal: 20, marginTop: 40 },
  extraCard: {
    backgroundColor: "#AA39AD",
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  extraText: { color: "white", fontSize: 16, fontWeight: "bold" },

  exploreButton: {
    width: width * 0.9,
    maxWidth: 400,
    height: 40,
    backgroundColor: "#180A2E",
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center", 
    alignSelf: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  
  exploreButtonText: { color: "white", fontSize: 16, fontWeight: "bold" },
});
