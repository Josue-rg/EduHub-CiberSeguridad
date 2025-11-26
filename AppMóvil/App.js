import React from "react";
import { View, Image, StyleSheet, TouchableOpacity, Text } from "react-native";
import { NavigationContainer, CommonActions } from "@react-navigation/native";
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItemList,
} from "@react-navigation/drawer";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import LoginScreen from "./screens/LoginScreen";
import RegisterScreen from "./screens/RegisterScreen";
import ForgotPasswordScreen from "./screens/ForgotPasswordScreen";
import VerifyCodeScreen from "./screens/VerifyCodeScreen";
import HomePageScreen from "./screens/HomePageScreen";
import ProfileScreen from "./screens/ProfileScreen";
import CoursesInProgressScreen from "./screens/CoursesInProgressScreen";
import CompletedCoursesScreen from "./screens/CompletedCoursesScreen";
import ResetPasswordScreen from "./screens/ResetPasswordScreen";
import ChangePasswordScreen from "./screens/ChangePasswordScreen";
import CategoryCoursesScreen from "./screens/CategoryCoursesScreen";
import BestRatedCoursesScreen from "./screens/BestRatedCoursesScreen";
import AllCoursesScreen from "./screens/AllCoursesScreen";
import CourseDetailScreen from "./screens/CourseDetailScreen";
import PaymentScreen from "./screens/PaymentScreen";
import CourseContentScreen from "./screens/CourseContentScreen";
import CourseFormScreen from "./screens/CourseFormScreen";
import ChapterContentScreen from "./screens/ChapterContentScreen";
import { AuthProvider, useAuth } from "./context/AuthContext";
import CourseCompletionCertificate from "./screens/CourseCompletionCertificate";
import CourseReviews from "./screens/CourseReviews";
import CoursesFinishesScreen from "./screens/CoursesFinishesScreen";
import PaymentReceiptsListScreen from "./screens/PaymentReceiptsListScreen";
import PaymentReceiptScreen from "./screens/PaymentReceiptScreen";

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

// ✅ Menú lateral personalizado con botones en la parte inferior
function CustomDrawerContent(props) {
  const navigation = useNavigation();
  const { logout } = useAuth(); // Usar el contexto de autenticación para cerrar sesión

  const handleLogout = async () => {
    await logout();
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "Login" }],
      })
    );
  };

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={{ flex: 1 }}>
      {/* 📌 Imagen en la parte superior */}
      <View style={styles.logoContainer}>
        <Image
          source={require("./assets/images/eduhub.jpeg")}
          style={styles.logo}
        />
      </View>

      {/* 📌 Opciones del menú */}
      <DrawerItemList {...props} />

      {/* 📌 Botones personalizados en la parte inferior */}
      <View style={styles.footerButtons}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate("ChangePassword")}
        >
          <Text style={styles.buttonText}>Cambiar Contraseña</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.buttonText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>
    </DrawerContentScrollView>
  );
}

// ✅ DrawerNavigator con menú personalizado
function DrawerNavigator({ route }) {
  const studentId = route?.params?.studentId;

  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerStyle: { backgroundColor: "#5f4172" },
        drawerLabelStyle: { color: "#FFFFFF" },
      }}
    >
      <Drawer.Screen
        name="Inicio"
        component={HomePageScreen}
        options={{ headerShown: false }}
        initialParams={{ studentId }}
      />
      <Drawer.Screen name="Perfil" component={ProfileScreen} />
      <Drawer.Screen
        name="Cursos en Progreso"
        component={CoursesInProgressScreen}
      />
      <Drawer.Screen
        name="Cursos Finalizados"
        component={CoursesFinishesScreen}
      />
      {/*
      <Drawer.Screen name="Pagos" component={PaymentReceiptsListScreen} />
      */}
      <Drawer.Screen
        name="ChangePassword"
        component={ChangePasswordScreen}
        options={{ drawerLabel: () => null, title: null }}
      />
      <Drawer.Screen
        name="Login"
        component={LoginScreen}
        options={{ drawerLabel: () => null, title: null }}
      />
    </Drawer.Navigator>
  );
}

// ✅ Componente Principal con AuthProvider
function Main() {
  const { user } = useAuth();

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={user ? "HomePage" : "Login"}>
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ title: "Iniciar Sesión" }}
        />
        <Stack.Screen
          name="Register"
          component={RegisterScreen}
          options={{ title: "Registro" }}
        />
        <Stack.Screen
          name="ForgotPassword"
          component={ForgotPasswordScreen}
          options={{ title: "Recuperar Contraseña" }}
        />
        <Stack.Screen
          name="VerifyCode"
          component={VerifyCodeScreen}
          options={{ title: "Verificar Código" }}
        />
        <Stack.Screen
          name="ResetPassword"
          component={ResetPasswordScreen}
          options={{ title: "Restablecer Contraseña" }}
        />

        {/* HomePage dentro de DrawerNavigator */}
        <Stack.Screen
          name="HomePage"
          component={DrawerNavigator}
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="ChangePassword"
          component={ChangePasswordScreen}
          options={{ title: "Cambiar Contraseña" }}
        />

        <Stack.Screen
          name="CategoryCourses"
          component={CategoryCoursesScreen}
          options={{ title: "Explorar Categorías" }}
        />

        <Stack.Screen
          name="BestRatedCourses"
          component={BestRatedCoursesScreen}
          options={{ title: "Cursos Mejor Rating" }}
        />

        <Stack.Screen
          name="AllCourses"
          component={AllCoursesScreen}
          options={{ title: "Cursos Disponibles" }}
        />

        <Stack.Screen
          name="CourseDetail"
          component={CourseDetailScreen}
          options={{ title: "Detalles del curso" }}
        />

        <Stack.Screen
          name="Payment"
          component={PaymentScreen}
          options={{ title: "Proceso de pago" }}
        />

        <Stack.Screen
          name="CourseContent"
          component={CourseContentScreen}
          options={({ route, navigation }) => ({
            title: "Contenido",
            headerLeft: () => (
              <TouchableOpacity
                onPress={() => navigation.popToTop()}
                style={{ marginLeft: 10 }}
              >
                <Ionicons name="arrow-back" size={24} color="#180A2E" />
              </TouchableOpacity>
            ),
          })}
        />

        <Stack.Screen
          name="ChapterContent"
          component={ChapterContentScreen}
          options={{ title: "Capítulo" }}
        />

        <Stack.Screen
          name="CourseFormScreen"
          component={CourseFormScreen}
          options={{ title: "Curso" }}
        />

        <Stack.Screen
          name="CourseReviews"
          component={CourseReviews}
          options={{ title: "Comentarios" }}
        />

        <Stack.Screen
          name="CompletedCoursesScreen"
          component={CompletedCoursesScreen}
          options={{ title: "completado" , headerBackVisible: false,}}
        />

        <Stack.Screen
          name="CourseCompletionCertificate"
          component={CourseCompletionCertificate}
          options={{ title: "Certificado del Curso" }}
        />

        <Stack.Screen
          name="PaymentReceipt"
          component={PaymentReceiptScreen}
          options={{ title: "Detalle del Comprobante" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Main />
    </AuthProvider>
  );
}

// ✅ Estilos
const styles = StyleSheet.create({
  logoContainer: {
    alignItems: "center",
    paddingVertical: 20,
  },
  logo: {
    width: 150,
    height: 150,
    resizeMode: "contain",
    borderRadius: 15,
  },
  footerButtons: {
    marginTop: "auto",
    padding: 20,
  },
  button: {
    backgroundColor: "#180A2E",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 10,
  },
  logoutButton: {
    backgroundColor: "#180A2E",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
