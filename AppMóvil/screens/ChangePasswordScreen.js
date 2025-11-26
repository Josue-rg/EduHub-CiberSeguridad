import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Keyboard
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiService } from "../services/apiService";
import FlashMessage, { showMessage } from "react-native-flash-message";

export default function ChangePasswordScreen({ navigation }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [isLoading, setIsLoading] = useState(false);

  // Limpiar errores cuando los campos cambian
  useEffect(() => {
    if (currentPassword) {
      setErrors(prev => ({ ...prev, currentPassword: "" }));
    }
  }, [currentPassword]);

  useEffect(() => {
    if (newPassword) {
      setErrors(prev => ({ ...prev, newPassword: "" }));
    }
  }, [newPassword]);

  useEffect(() => {
    if (confirmPassword) {
      setErrors(prev => ({ ...prev, confirmPassword: "" }));
    }
  }, [confirmPassword]);

  const resetForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setErrors({
      currentPassword: "",
      newPassword: "",
      confirmPassword: ""
    });
  };

  // Validación de contraseña
  const validatePassword = (password) => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);

    if (password.length < minLength) {
      return "La contraseña debe tener al menos 8 caracteres";
    }
    
    if (!hasUpperCase) {
      return "La contraseña debe incluir al menos una letra mayúscula";
    }
    
    if (!hasLowerCase) {
      return "La contraseña debe incluir al menos una letra minúscula";
    }
    
    if (!hasNumbers) {
      return "La contraseña debe incluir al menos un número";
    }
    
    return ""; // Sin errores
  };

  // Validación de todos los campos
  const validateForm = () => {
    const newErrors = {
      currentPassword: "",
      newPassword: "",
      confirmPassword: ""
    };
    
    let isValid = true;

    // Validar contraseña actual
    if (!currentPassword) {
      newErrors.currentPassword = "La contraseña actual es obligatoria";
      isValid = false;
    }

    // Validar nueva contraseña
    if (!newPassword) {
      newErrors.newPassword = "La nueva contraseña es obligatoria";
      isValid = false;
    } else {
      const passwordError = validatePassword(newPassword);
      if (passwordError) {
        newErrors.newPassword = passwordError;
        isValid = false;
      }
    }

    // Validar confirmación de contraseña
    if (!confirmPassword) {
      newErrors.confirmPassword = "Debe confirmar la nueva contraseña";
      isValid = false;
    } else if (confirmPassword !== newPassword) {
      newErrors.confirmPassword = "Las contraseñas no coinciden";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleChangePassword = async () => {
    // Ocultar teclado
    Keyboard.dismiss();
    
    // Validar el formulario
    const isValid = validateForm();
    if (!isValid) {
      showMessage({
        message: "Error de validación",
        description: "Por favor, corrija los errores en el formulario",
        type: "danger",
        position: "top",
        floating: true,
        duration: 3000,
      });
      return;
    }

    setIsLoading(true);

    try {
      // Mostrar mensaje de procesamiento
      showMessage({
        message: "Procesando",
        description: "Actualizando contraseña...",
        type: "info",
        position: "top",
        floating: true,
        duration: 1500,
      });

      // Obtener datos del usuario almacenados
      const userDataString = await AsyncStorage.getItem("userData");
      if (!userDataString) {
        throw new Error("No se encontraron datos de usuario");
      }

      const userData = JSON.parse(userDataString);
      const userId = userData.id;

      // Llamar a la API para cambiar la contraseña
      const response = await apiService.put(`/users/${userId}/change-password`, {
        currentPassword,
        newPassword,
      });

      // Limpiar el formulario inmediatamente después de una respuesta exitosa
      resetForm();

      // Mostrar mensaje de éxito
      showMessage({
        message: "¡Éxito!",
        description: "Contraseña actualizada correctamente",
        type: "success",
        position: "top",
        floating: true,
        duration: 3000,
        onHide: () => {
          navigation.navigate("HomePage");
        }
      });
    } catch (error) {
      console.error("Error al cambiar contraseña:", error);
      let errorMessage = "Ocurrió un error al cambiar la contraseña";
      
      if (error.response) {
        errorMessage = error.response.data.message || errorMessage;
        
        // Manejo específico para error de contraseña actual incorrecta
        if (error.response.status === 400) {
          setErrors(prev => ({ 
            ...prev, 
            currentPassword: "La contraseña actual es incorrecta" 
          }));
        }
      }
      
      showMessage({
        message: "Error",
        description: errorMessage,
        type: "danger",
        position: "top",
        floating: true,
        duration: 4000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <FlashMessage position="top" />
      
      <Text style={styles.title}>Cambiar Contraseña</Text>

      <View style={styles.formContainer}>
        <Text style={styles.label}>Contraseña actual</Text>
        <TextInput
          style={[styles.input, errors.currentPassword ? styles.inputError : null]}
          placeholder="Ingrese su contraseña actual"
          secureTextEntry
          value={currentPassword}
          onChangeText={setCurrentPassword}
        />
        {errors.currentPassword ? (
          <Text style={styles.errorText}>{errors.currentPassword}</Text>
        ) : null}

        <Text style={styles.label}>Nueva contraseña</Text>
        <TextInput
          style={[styles.input, errors.newPassword ? styles.inputError : null]}
          placeholder="Ingrese su nueva contraseña"
          secureTextEntry
          value={newPassword}
          onChangeText={setNewPassword}
        />
        {errors.newPassword ? (
          <Text style={styles.errorText}>{errors.newPassword}</Text>
        ) : null}
        <Text style={styles.passwordRequirements}>
          La contraseña debe tener al menos 8 caracteres e incluir mayúsculas, minúsculas y números
        </Text>

        <Text style={styles.label}>Confirmar nueva contraseña</Text>
        <TextInput
          style={[styles.input, errors.confirmPassword ? styles.inputError : null]}
          placeholder="Confirme su nueva contraseña"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />
        {errors.confirmPassword ? (
          <Text style={styles.errorText}>{errors.confirmPassword}</Text>
        ) : null}
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={handleChangePassword}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Cambiar Contraseña</Text>
        )}
      </TouchableOpacity>
      
      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => navigation.goBack()}
        disabled={isLoading}
      >
        <Text style={styles.cancelButtonText}>Cancelar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "white",
  },
  title: { 
    fontSize: 24, 
    fontWeight: "bold", 
    marginBottom: 30,
    color: "#333"
  },
  formContainer: {
    width: "100%",
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 5,
    color: "#333",
  },
  errorText: { 
    color: "red", 
    fontSize: 12, 
    marginTop: 5,
    marginBottom: 10 
  },
  passwordRequirements: {
    fontSize: 12,
    color: "#666",
    marginTop: 5,
    marginBottom: 15,
    fontStyle: "italic"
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
  button: {
    width: "100%",
    backgroundColor: "#180A2E",
    padding: 12,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    height: 50,
    marginBottom: 15,
  },
  buttonText: { 
    color: "white", 
    fontSize: 16, 
    fontWeight: "bold" 
  },
  cancelButton: {
    width: "100%",
    backgroundColor: "transparent",
    padding: 12,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  cancelButtonText: {
    color: "#333",
    fontSize: 16,
  },
});