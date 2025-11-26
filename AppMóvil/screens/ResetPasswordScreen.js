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

export default function ResetPasswordScreen({ navigation, route }) {
  const { email } = route.params;
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleResetPassword = async () => {
    if (!newPassword || !confirmPassword) {
      setError("Todos los campos son obligatorios.");
      return;
    }

    if (newPassword.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d]+$/;
    if (!passwordRegex.test(newPassword)) {
      setError(
        "La contraseña debe contener al menos una letra mayúscula, una minúscula y un número"
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      // Obtener el ID del usuario por su correo
      const response = await apiService.get("/users");
      const users = response;
      const user = users.find((u) => u.email === email);

      if (!user) {
        setError("Usuario no encontrado.");
        return;
      }

      // Cambiar la contraseña
      await apiService.put(`/users/${user.id}/reset-password`, {
        newPassword: newPassword,
      });

      Alert.alert("Éxito", "Contraseña cambiada correctamente", [
        { text: "OK", onPress: () => navigation.replace("Login") },
      ]);
    } catch (error) {
      setError("Error al cambiar la contraseña. Inténtalo de nuevo.");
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
      <Text style={styles.title}>Cambiar Contraseña</Text>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Text style={styles.label}>Contraseña nueva</Text>
      <TextInput
        style={styles.input}
        placeholder="Nueva Contraseña"
        onChangeText={setNewPassword}
        value={newPassword}
        secureTextEntry
        autoCapitalize="none"
        editable={!loading}
      />

      <Text style={styles.label}>Confirmar contraseña</Text>
      <TextInput
        style={styles.input}
        placeholder="Confirmar Contraseña"
        onChangeText={setConfirmPassword}
        value={confirmPassword}
        secureTextEntry
        autoCapitalize="none"
        editable={!loading}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleResetPassword}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" size="small" />
        ) : (
          <Text style={styles.buttonText}>Confirmar</Text>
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
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
  label: { fontSize: 16, marginBottom: 5, alignSelf: "flex-start" },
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
