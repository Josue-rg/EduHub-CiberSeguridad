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

export default function VerifyCodeScreen({ navigation, route }) {
  const { email, expectedCode } = route.params;
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerifyCode = async () => {
    if (!code) {
      setError("El código es obligatorio.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      // Verificar el código localmente (como en la web)
      if (code === expectedCode) {
        Alert.alert(
          "Código Verificado",
          "Ahora puedes restablecer tu contraseña."
        );
        navigation.navigate("ResetPassword", { email });
      } else {
        setError("Código incorrecto.");
      }
    } catch (error) {
      setError("Error al verificar el código.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setLoading(true);
    try {
      // Generar un nuevo código
      const newCode = Math.floor(1000 + Math.random() * 9000).toString();

      // Enviar el nuevo código usando el servicio de API
      await apiService.sendEmailJSCode(email, newCode);

      Alert.alert(
        "Código reenviado",
        `Se ha enviado un nuevo código a ${email}`
      );
      // Actualizar el código esperado
      navigation.setParams({ expectedCode: newCode });
    } catch (error) {
      setError("Error al reenviar el código.");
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
      <Text style={styles.title}>Verificación de Contraseña</Text>
      <Text style={styles.subtitle}>
        Ingrese el código de verificación enviado a su correo
      </Text>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <TextInput
        style={styles.input}
        placeholder="Ingrese el código"
        onChangeText={setCode}
        value={code}
        keyboardType="numeric"
        autoCapitalize="none"
        editable={!loading}
        maxLength={4}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleVerifyCode}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" size="small" />
        ) : (
          <Text style={styles.buttonText}>Continuar</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={handleResendCode} disabled={loading}>
        <Text style={styles.linkText}>Volver a enviar código</Text>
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
