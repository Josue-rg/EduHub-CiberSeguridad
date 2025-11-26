import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  ActivityIndicator,
} from "react-native";
import { apiService } from "../services/apiService";

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const generateCode = () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
  };

  const handleSendCode = async () => {
    if (!email) {
      setError("El correo electrónico es obligatorio.");
      return;
    }

    if (!validateEmail(email)) {
      setError("Ingrese un correo válido.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      // Verificar si el correo existe
      const response = await apiService.get("/users/emails");
      const emails = response;

      if (!emails.includes(email)) {
        setError("Este correo aún no está registrado.");
        return;
      }

      // Generar el código
      const code = generateCode();
      setVerificationCode(code);

      // Enviar el código usando el servicio de API
      await apiService.sendEmailJSCode(email, code);

      Alert.alert("Código enviado", `Se ha enviado un código a ${email}`);
      navigation.navigate("VerifyCode", { email, expectedCode: code });
    } catch (error) {
      setError("Error al enviar el código. Inténtalo de nuevo.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/images/eduhub.jpeg")}
        style={styles.logo}
      />
      <Text style={styles.title}>Recuperar Contraseña</Text>
      <Text style={styles.subtitle}>
        Ingrese su correo electrónico para recuperar su cuenta
      </Text>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <TextInput
        style={styles.input}
        placeholder="Correo electrónico"
        onChangeText={setEmail}
        value={email}
        keyboardType="email-address"
        autoCapitalize="none"
        editable={!loading}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleSendCode}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" size="small" />
        ) : (
          <Text style={styles.buttonText}>Continuar</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.navigate("Login")}
        disabled={loading}
      >
        <Text style={styles.linkText}>Volver al inicio de sesión</Text>
      </TouchableOpacity>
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
  logo: { width: 200, height: 200, marginBottom: 20, borderRadius: 15 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 10 },
  subtitle: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: "center",
    color: "#666",
  },
  errorText: { color: "red", marginBottom: 10 },
  input: {
    width: "100%",
    height: 40,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    paddingHorizontal: 10,
    marginBottom: 15,
  },
  button: {
    width: "100%",
    backgroundColor: "#180A2E",
    padding: 10,
    borderRadius: 5,
    alignItems: "center",
  },
  buttonDisabled: {
    backgroundColor: "#A29CB2",
  },
  buttonText: { color: "white", fontSize: 16, fontWeight: "bold" },
  linkText: { color: "blue", fontSize: 14, marginTop: 10 },
});
