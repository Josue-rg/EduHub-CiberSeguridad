import React, { useState, useEffect } from "react";
import { API_URL } from "../services/apiService";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  Keyboard
} from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import FlashMessage, { showMessage } from "react-native-flash-message";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Limpiar errores cuando el usuario comienza a escribir
  useEffect(() => {
    setEmailError("");
  }, [email]);

  useEffect(() => {
    setPasswordError("");
  }, [password]);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = () => {
    let isValid = true;

    if (!email) {
      setEmailError("El correo electrónico es obligatorio");
      isValid = false;
    } else if (!validateEmail(email)) {
      setEmailError("Ingrese un correo electrónico válido");
      isValid = false;
    }

    if (!password) {
      setPasswordError("La contraseña es obligatoria");
      isValid = false;
    } else if (password.length < 8) {
      setPasswordError("La contraseña debe tener al menos 8 caracteres");
      isValid = false;
    }

    return isValid;
  };

  const handleLogin = async () => {
    // Ocultar el teclado
    Keyboard.dismiss();
    
    // Validar formulario
    if (!validateForm()) {
      showMessage({
        message: "Error de validación",
        description: "Por favor, complete correctamente todos los campos",
        type: "danger",
        duration: 3000,
      });
      return;
    }

    setLoading(true);
    
    try {
      showMessage({
        message: "Iniciando sesión",
        description: "Verificando credenciales...",
        type: "info",
        duration: 2000,
      });

      const response = await axios.post(`${API_URL}/users/login`, {
        email,
        password,
      }, {
        timeout: 10000 // 10 segundos de timeout
      });

      if (response.status === 200) {
        const userData = response.data;
        await AsyncStorage.setItem("userData", JSON.stringify(userData));
        await AsyncStorage.setItem("token", userData.token || "");        
        await AsyncStorage.setItem("studentId", String(userData.id || ""));
        
        const studentId = userData.id;

        if (userData.roles && userData.roles.some(role => role.name === "STUDENT")) {
          showMessage({
            message: "¡Bienvenido!",
            description: `Hola, ${userData.name || "estudiante"}`,
            type: "success",
            duration: 2000,
          });
          
          // Pequeño retraso para que el usuario vea el mensaje de bienvenida
          setTimeout(() => {
            navigation.replace("HomePage", { studentId });
          }, 1000);
        } else {
          showMessage({
            message: "Acceso denegado",
            description: "Esta aplicación es solo para estudiantes",
            type: "warning",
            duration: 4000,
          });
        }
      }
    } catch (error) {
      console.error("Error de inicio de sesión:", error);
      
      if (error.response) {
        // El servidor respondió con un código de estado diferente de 2xx
        if (error.response.status === 401) {
          showMessage({
            message: "Credenciales incorrectas",
            description: "El correo o la contraseña no son válidos",
            type: "danger",
            duration: 3000,
          });
        } else if (error.response.status === 403) {
          showMessage({
            message: "Cuenta inactiva",
            description: "Tu cuenta está inactiva. Contacta al administrador",
            type: "warning",
            duration: 4000,
          });
        } else {
          showMessage({
            message: "Error del servidor",
            description: error.response.data?.message || "Ocurrió un error en el servidor",
            type: "danger",
            duration: 3000,
          });
        }
      } else if (error.request) {
        // La solicitud se realizó pero no se recibió respuesta
        showMessage({
          message: "Error de conexión",
          description: "No hay respuesta del servidor. Verifica tu conexión",
          type: "danger",
          duration: 4000,
        });
      } else {
        // Error al configurar la solicitud
        showMessage({
          message: "Error de solicitud",
          description: "Error al procesar la solicitud de inicio de sesión",
          type: "danger",
          duration: 3000,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    navigation.navigate("ForgotPassword");
  };

  const handleRegister = () => {
    navigation.navigate("Register");
  };

  return (
    <View style={styles.container}>
      <FlashMessage position="top" />
      
      <Image source={require("../assets/images/eduhub.jpeg")} style={styles.logo} />
      <Text style={styles.title}>Iniciar Sesión</Text>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Correo electrónico</Text>
        <TextInput
          style={[styles.input, emailError ? styles.inputError : null]}
          placeholder="Ingrese su correo electrónico"
          onChangeText={setEmail}
          value={email}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Contraseña</Text>
        <TextInput
          style={[styles.input, passwordError ? styles.inputError : null]}
          placeholder="Ingrese su contraseña"
          onChangeText={setPassword}
          value={password}
          secureTextEntry
          autoCapitalize="none"
        />
        {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}
      </View>

      <TouchableOpacity 
        style={styles.button} 
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Ingresar</Text>
        )}
      </TouchableOpacity>

      <View style={styles.linksContainer}>
        <TouchableOpacity onPress={handleForgotPassword}>
          <Text style={styles.linkText}>¿Olvidaste tu contraseña?</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleRegister}>
          <Text style={styles.linkText}>Crear una cuenta</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "white",
  },
  logo: { 
    width: 200, 
    height: 200, 
    marginBottom: 20, 
    borderRadius: 15
  },
  title: { 
    fontSize: 24, 
    fontWeight: "bold", 
    marginBottom: 20 
  },
  inputContainer: {
    width: "100%",
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 5,
    color: "#333",
  },
  input: {
    width: "100%",
    height: 45,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    paddingHorizontal: 10,
  },
  inputError: {
    borderColor: "red",
    borderWidth: 1,
  },
  errorText: { 
    color: "red", 
    fontSize: 12, 
    marginTop: 5 
  },
  button: {
    width: "100%",
    height: 45,
    backgroundColor: "#180A2E",
    padding: 10,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  buttonText: { 
    color: "white", 
    fontSize: 16, 
    fontWeight: "bold" 
  },
  linksContainer: { 
    marginTop: 20, 
    alignItems: "center" 
  },
  linkText: { 
    color: "#3498db", 
    fontSize: 14, 
    marginTop: 10 
  },
});