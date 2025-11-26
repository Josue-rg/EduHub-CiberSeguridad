import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { TextInput } from "react-native";
import { apiService } from "../services/apiService";


// Esquema de validación con Yup
const registerSchema = yup.object().shape({
  fullName: yup
    .string()
    .required("El nombre completo es obligatorio")
    .min(3, "El nombre debe tener al menos 3 caracteres"),
    
  birthDate: yup
    .string()
    .required("La fecha de nacimiento es obligatoria")
    .matches(
      /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/,
      "Formato de fecha inválido. Debe ser DD/MM/AAAA"
    ),
    
  phoneNumber: yup
    .string()
    .required("El número de celular es obligatorio")
    .matches(/^[0-9]{10}$/, "El número debe tener 10 dígitos"),
    
  email: yup
    .string()
    .required("El correo electrónico es obligatorio")
    .email("Ingrese un correo electrónico válido"),
    
  password: yup
    .string()
    .required("La contraseña es obligatoria")
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "La contraseña debe contener al menos una letra mayúscula, una minúscula y un número"
    ),
});

export default function RegisterScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  
  // Configuración de React Hook Form con Yup
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      fullName: "",
      birthDate: "",
      phoneNumber: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    const formattedBirthDate = data.birthDate.split('/').reverse().join('-');
    
    try {
      const response = await apiService.post(`/users/save/student`, {
        name: data.fullName,
        birthdate: formattedBirthDate,
        phone: data.phoneNumber,
        email: data.email,
        password: data.password,
      });
  
      // Verifica si la respuesta existe y es exitosa
      if (response) {
        Alert.alert("Registro exitoso", `Bienvenido, ${data.fullName}!`);
        navigation.replace("Login");
      }
    } catch (error) {
      let errorMessage = "No se pudo completar el registro. Inténtalo nuevamente.";
      
      if (error.response) {
        // Verifica específicamente el mensaje sobre el rol
        if (typeof error.response.data === 'string' && 
            error.response.data.includes("Rol Student no encontrado")) {
          errorMessage = "Error de configuración: Rol Student no existe en el sistema";
        } else if (error.response.data) {
          // Si hay un mensaje de error, úsalo
          errorMessage = typeof error.response.data === 'string' 
            ? error.response.data 
            : JSON.stringify(error.response.data);
        }
      }
      
      Alert.alert("Error de registro", errorMessage);
      console.error("Error en el registro:", error);
    } finally {
      setLoading(false);
    }
  }; 
  
  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        <Image source={require("../assets/images/eduhub.jpeg")} style={styles.logo} />

        <Text style={styles.title}>Registro</Text>

        {/* Campo: Nombre Completo */}
        <Controller
          control={control}
          name="fullName"
          render={({ field: { onChange, value, onBlur } }) => (
            <>
              <TextInput
                style={[styles.input, errors.fullName && styles.inputError]}
                placeholder="Nombre Completo"
                onChangeText={onChange}
                value={value}
                onBlur={onBlur}
                editable={!loading}
              />
              {errors.fullName && (
                <Text style={styles.errorText}>{errors.fullName.message}</Text>
              )}
            </>
          )}
        />

        {/* Campo: Fecha de Nacimiento */}
        <Controller
          control={control}
          name="birthDate"
          render={({ field: { onChange, value, onBlur } }) => (
            <>
              <TextInput
                style={[styles.input, errors.birthDate && styles.inputError]}
                placeholder="Fecha de Nacimiento (DD/MM/AAAA)"
                onChangeText={onChange}
                value={value}
                onBlur={onBlur}
                editable={!loading}
              />
              {errors.birthDate && (
                <Text style={styles.errorText}>{errors.birthDate.message}</Text>
              )}
            </>
          )}
        />

        {/* Campo: Número de Celular */}
        <Controller
          control={control}
          name="phoneNumber"
          render={({ field: { onChange, value, onBlur } }) => (
            <>
              <TextInput
                style={[styles.input, errors.phoneNumber && styles.inputError]}
                placeholder="Número de Celular"
                onChangeText={onChange}
                value={value}
                onBlur={onBlur}
                keyboardType="numeric"
                editable={!loading}
              />
              {errors.phoneNumber && (
                <Text style={styles.errorText}>{errors.phoneNumber.message}</Text>
              )}
            </>
          )}
        />

        {/* Campo: Correo Electrónico */}
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value, onBlur } }) => (
            <>
              <TextInput
                style={[styles.input, errors.email && styles.inputError]}
                placeholder="Correo Electrónico"
                onChangeText={onChange}
                value={value}
                onBlur={onBlur}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
              />
              {errors.email && (
                <Text style={styles.errorText}>{errors.email.message}</Text>
              )}
            </>
          )}
        />

        {/* Campo: Contraseña */}
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, value, onBlur } }) => (
            <>
              <TextInput
                style={[styles.input, errors.password && styles.inputError]}
                placeholder="Contraseña"
                onChangeText={onChange}
                value={value}
                onBlur={onBlur}
                secureTextEntry
                autoCapitalize="none"
                editable={!loading}
              />
              {errors.password && (
                <Text style={styles.errorText}>{errors.password.message}</Text>
              )}
            </>
          )}
        />

        {/* Botón de Registro */}
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSubmit(onSubmit)}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Text style={styles.buttonText}>Registrarse</Text>
          )}
        </TouchableOpacity>

        {/* Enlace para ir a Login */}
        <TouchableOpacity 
          style={styles.loginLink} 
          onPress={() => navigation.navigate("Login")}
          disabled={loading}
        >
          <Text style={styles.loginLinkText}>¿Ya tienes cuenta? Iniciar sesión</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "white",
  },
  logo: {
    width: 150,
    height: 150,
    marginBottom: 20,
    borderRadius: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  input: {
    width: "100%",
    height: 40,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    paddingHorizontal: 10,
    marginBottom: 5,
  },
  inputError: {
    borderColor: "red",
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginBottom: 10,
    alignSelf: "flex-start",
    paddingLeft: 5,
  },
  button: {
    width: "100%",
    backgroundColor: "#180A2E",
    padding: 12,
    borderRadius: 5,
    alignItems: "center",
    marginTop: 10,
  },
  buttonDisabled: {
    backgroundColor: "#666",
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  loginLink: {
    marginTop: 20,
  },
  loginLinkText: {
    color: "#180A2E",
    fontSize: 14,
  },
});