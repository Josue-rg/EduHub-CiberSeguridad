import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
  Modal,
} from "react-native";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../services/apiService";
import { useFocusEffect } from "@react-navigation/native";
import FlashMessage, { showMessage } from "react-native-flash-message";
import {
  format,
  addMonths,
  addYears,
  subYears,
  subMonths,
  setDate,
  setMonth,
  setYear,
} from "date-fns";
import { es } from "date-fns/locale";

export default function ProfileScreen() {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState(
    require("../assets/images/estudiante.png")
  );
  const [user, setUser] = useState({
    id: null,
    name: "",
    birthdate: "",
    phone: "",
    email: "",
    img: null,
    status: true,
  });
  const [originalUser, setOriginalUser] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [errors, setErrors] = useState({
    name: "",
    birthdate: "",
    phone: "",
    email: "",
  });
  const [isDatePickerVisible, setDatePickerVisible] = useState(false);
  const [date, setDate] = useState(new Date());
  const [tempDate, setTempDate] = useState(new Date());

  useFocusEffect(
    useCallback(() => {
      fetchUserData();
      setIsEditing(false);
    }, [])
  );

  const fetchUserData = async () => {
    setIsLoading(true);
    try {
      const storedUser = await AsyncStorage.getItem("userData");
      if (!storedUser) {
        setIsLoading(false);
        return;
      }

      const { id, token } = JSON.parse(storedUser);
      const response = await axios.get(`${API_URL}/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000, // 10 segundos
      });

      const userData = response.data;
      // Formatear la fecha si es necesario
      if (userData.birthdate && userData.birthdate.includes("T")) {
        userData.birthdate = userData.birthdate.split("T")[0];
      }

      // Convertir la fecha de nacimiento a un objeto Date
      if (userData.birthdate) {
        const [year, month, day] = userData.birthdate.split("-").map(Number);
        setDate(new Date(year, month - 1, day));
        setTempDate(new Date(year, month - 1, day));
      }

      setUser(userData);
      setOriginalUser(userData);

      if (userData.img) {
        await loadUserPhoto(id, token);
      }
      setIsLoading(false);
    } catch (error) {
      console.error("Error al obtener datos del usuario:", error);
      showMessage({
        message: "Error",
        description: "No se pudieron cargar los datos del perfil.",
        type: "danger",
        duration: 3000,
      });
      setIsLoading(false);
    }
  };

  const loadUserPhoto = async (userId, token) => {
    try {
      const response = await fetch(`${API_URL}/users/${userId}/photo`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const blob = await response.blob();
        const reader = new FileReader();
        reader.onload = () => {
          setPreviewImage({ uri: reader.result });
        };
        reader.readAsDataURL(blob);
      }
    } catch (error) {
      console.error("Error al cargar la foto:", error);
    }
  };

  const handleImagePick = async () => {
    try {
      // Usar MediaType en lugar de MediaTypeOptions (deprecado)
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaType
          ? [ImagePicker.MediaType.Images]
          : ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5, // Reducir calidad para disminuir tamaño
      });

      if (!result.canceled) {
        setPreviewImage({ uri: result.assets[0].uri });
        setSelectedFile(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Error al seleccionar imagen:", error);
      showMessage({
        message: "Error",
        description: "No se pudo seleccionar la imagen",
        type: "danger",
        duration: 3000,
      });
    }
  };

  const uploadImage = async (imageUri) => {
    try {
      const storedUser = await AsyncStorage.getItem("userData");
      if (!storedUser) return null;

      const { id, token } = JSON.parse(storedUser);

      // Crear FormData directamente sin convertir a blob
      const formData = new FormData();

      // Agregar la imagen como objeto de archivo con uri, type y name
      formData.append("img", {
        uri: imageUri,
        type: "image/jpeg",
        name: "profile.jpg",
      });

      // Usar timeout más largo para evitar problemas de red
      const uploadResponse = await fetch(
        `${API_URL}/users/${id}/upload-photo`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          body: formData,
          timeout: 30000, // 30 segundos de timeout
        }
      );

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        console.error("Respuesta de error del servidor:", errorText);
        throw new Error("Error al subir imagen: " + uploadResponse.status);
      }

      return await uploadResponse.json();
    } catch (error) {
      console.error("Error detallado al subir imagen:", error);
      showMessage({
        message: "Error al subir imagen",
        description: "Verifica tu conexión a internet y el tamaño de la imagen",
        type: "danger",
        duration: 5000,
      });
      throw error;
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    hideDatePicker();
  };

  // Validación de edad (mayor de 18 años)
  const validateAge = (birthdate) => {
    if (!birthdate) return "La fecha de nacimiento es obligatoria";

    const today = new Date();
    const birthdateObj = new Date(birthdate);

    // Verificar formato de fecha válido
    if (isNaN(birthdateObj.getTime())) {
      return "Formato de fecha inválido. Use YYYY-MM-DD";
    }

    let age = today.getFullYear() - birthdateObj.getFullYear();
    const monthDiff = today.getMonth() - birthdateObj.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthdateObj.getDate())
    ) {
      age--;
    }

    if (age < 18) {
      return "Debes ser mayor de 18 años";
    }

    return "";
  };

  // Validación de correo electrónico
  const validateEmail = (email) => {
    if (!email) return "El correo electrónico es obligatorio";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return "Formato de correo electrónico inválido";
    }

    return "";
  };

  // Validación de número telefónico (10 dígitos)
  const validatePhone = (phone) => {
    if (!phone) return "El número telefónico es obligatorio";

    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phone)) {
      return "El número telefónico debe tener exactamente 10 dígitos";
    }

    return "";
  };

  // Validación de nombre
  const validateName = (name) => {
    if (!name) return "El nombre es obligatorio";
    if (name.trim().length < 3) {
      return "El nombre debe tener al menos 3 caracteres";
    }
    return "";
  };

  // Verificar si hay cambios en los datos
  const hasChanges = () => {
    return (
      user.name !== originalUser.name ||
      user.birthdate !== originalUser.birthdate ||
      user.phone !== originalUser.phone ||
      selectedFile !== null
    );
  };

  // Verificar si hay email duplicado
  const checkEmailExists = async (email) => {
    try {
      const storedUser = await AsyncStorage.getItem("userData");
      if (!storedUser) return false;

      const { token } = JSON.parse(storedUser);

      const response = await axios.get(`${API_URL}/users/email/${email}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Si el correo existe y no pertenece al usuario actual
      return response.data && response.data.email !== originalUser.email;
    } catch (error) {
      // Si hay un error 404, significa que el email no existe
      if (error.response && error.response.status === 404) {
        return false;
      }
      console.error("Error al verificar email:", error);
      return false;
    }
  };

  const validateForm = async () => {
    const newErrors = {
      name: validateName(user.name),
      birthdate: validateAge(user.birthdate),
      phone: validatePhone(user.phone),
      email: validateEmail(user.email),
    };

    // Verificar si el correo ya está registrado (solo si se cambió)
    if (user.email !== originalUser.email && !newErrors.email) {
      const emailExists = await checkEmailExists(user.email);
      if (emailExists) {
        newErrors.email = "Este correo electrónico ya está registrado";
      }
    }

    setErrors(newErrors);

    // Retorna true si no hay errores
    return !Object.values(newErrors).some((error) => error);
  };

  const handleSave = async () => {
    // Validar el formulario antes de guardar
    const isValid = await validateForm();
    if (!isValid) {
      showMessage({
        message: "Error de validación",
        description: "Por favor, corrija los errores antes de guardar",
        type: "warning",
        duration: 3000,
      });
      return;
    }

    // Verificar si hay cambios
    if (!hasChanges()) {
      showMessage({
        message: "Sin cambios",
        description: "No se detectaron cambios en la información",
        type: "info",
        duration: 3000,
      });
      setIsEditing(false);
      return;
    }

    try {
      showMessage({
        message: "Procesando",
        description: "Guardando cambios...",
        type: "info",
        duration: 2000,
      });

      const storedUser = await AsyncStorage.getItem("userData");
      if (!storedUser) return;

      const { id, token } = JSON.parse(storedUser);
      let updatedImgData = user.img;

      // Subir nueva imagen si se seleccionó una
      if (selectedFile) {
        try {
          const uploadResponse = await uploadImage(selectedFile);
          if (uploadResponse && uploadResponse.img) {
            updatedImgData = uploadResponse.img;
          }
        } catch (imageError) {
          // Si falla la carga de imagen, continuamos sin actualizar la imagen
          console.warn(
            "No se pudo actualizar la imagen, continuando con otros datos:",
            imageError
          );
          showMessage({
            message: "Advertencia",
            description:
              "No se pudo actualizar la imagen, pero se guardarán los demás datos",
            type: "warning",
            duration: 3000,
          });
        }
      }

      const updatedUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        birthdate: user.birthdate,
        phone: user.phone,
        status: user.status,
        img: updatedImgData,
        password: originalUser.password || "",
      };

      try {
        const response = await axios.put(`${API_URL}/users`, updatedUser, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          timeout: 10000, // 10 segundos de timeout
        });

        await AsyncStorage.setItem(
          "userData",
          JSON.stringify({
            ...JSON.parse(storedUser),
            ...response.data,
          })
        );

        showMessage({
          message: "Éxito",
          description: "Perfil actualizado correctamente",
          type: "success",
          duration: 3000,
        });

        setIsEditing(false);
        setOriginalUser(response.data);
        setSelectedFile(null);
        fetchUserData();
      } catch (updateError) {
        console.error(
          "Error específico al actualizar datos del usuario:",
          updateError
        );
        showMessage({
          message: "Error",
          description: "Error al actualizar datos. Intente de nuevo más tarde.",
          type: "danger",
          duration: 3000,
        });
        setIsEditing(true);
      }
    } catch (error) {
      console.error("Error general al actualizar perfil:", error);
      showMessage({
        message: "Error",
        description: "No se pudo actualizar el perfil",
        type: "danger",
        duration: 3000,
      });
      setIsEditing(true);
    }
  };

  const handleInputChange = (field, value) => {
    // Actualizar el campo
    setUser({ ...user, [field]: value });

    // Limpiar el error al editar
    setErrors({ ...errors, [field]: "" });
  };

  const showDatePicker = () => {
    setTempDate(date);
    setDatePickerVisible(true);
  };

  const hideDatePicker = () => {
    setDatePickerVisible(false);
  };

  const handleConfirm = () => {
    setDate(tempDate);
    // Formatear la fecha como YYYY-MM-DD para el backend
    const formattedDate = format(tempDate, "yyyy-MM-dd");
    handleInputChange("birthdate", formattedDate);
    hideDatePicker();
  };

  const changeDay = (increment) => {
    const newDate = addDays(tempDate, increment);
    setTempDate(newDate);
  };

  const changeMonth = (increment) => {
    const newDate = addMonths(tempDate, increment);
    setTempDate(newDate);
  };

  const changeYear = (increment) => {
    const newDate = addYears(tempDate, increment);
    setTempDate(newDate);
  };

  const addDays = (date, days) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <FlashMessage position="top" />

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#AA39AD" />
          <Text style={styles.loadingText}>Cargando datos del perfil...</Text>
        </View>
      ) : (
        <>
          {/* Foto de Perfil */}
          <TouchableOpacity onPress={isEditing ? handleImagePick : null}>
            <Image source={previewImage} style={styles.profileImage} />
            {isEditing && (
              <Text style={styles.changePhotoText}>Cambiar foto</Text>
            )}
          </TouchableOpacity>

          {/* Datos del Usuario */}
          <View style={styles.infoContainer}>
            <Text style={styles.label}>Nombre Completo</Text>
            <TextInput
              style={[styles.input, errors.name ? styles.inputError : null]}
              value={user.name}
              editable={isEditing}
              onChangeText={(text) => handleInputChange("name", text)}
            />
            {errors.name ? (
              <Text style={styles.errorText}>{errors.name}</Text>
            ) : null}

            <Text style={styles.label}>Correo Electrónico</Text>
            <TextInput
              style={[styles.input, errors.email ? styles.inputError : null]}
              value={user.email}
              editable={false}
            />
            {errors.email ? (
              <Text style={styles.errorText}>{errors.email}</Text>
            ) : null}

            <Text style={styles.label}>Fecha de Nacimiento</Text>
            {isEditing ? (
              <TouchableOpacity
                style={[
                  styles.datePickerButton,
                  errors.birthdate ? styles.inputError : null,
                ]}
                onPress={showDatePicker}
              >
                <Text style={styles.datePickerButtonText}>
                  {user.birthdate
                    ? format(date, "dd/MM/yyyy", { locale: es })
                    : "Seleccionar fecha"}
                </Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.dateText}>
                {user.birthdate
                  ? format(date, "dd/MM/yyyy", { locale: es })
                  : "No especificada"}
              </Text>
            )}
            {errors.birthdate ? (
              <Text style={styles.errorText}>{errors.birthdate}</Text>
            ) : null}

            {/* Modal de selección de fecha personalizado */}
            <Modal
              visible={isDatePickerVisible}
              transparent={true}
              animationType="fade"
              onRequestClose={hideDatePicker}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>Seleccionar Fecha</Text>

                  <View style={styles.dateSelectorContainer}>
                    {/* Selector de día */}
                    <View style={styles.dateSelectorColumn}>
                      <Text style={styles.dateSelectorLabel}>Día</Text>
                      <View style={styles.dateSelectorControls}>
                        <TouchableOpacity
                          onPress={() => changeDay(-1)}
                          style={styles.dateSelectorButton}
                        >
                          <Text style={styles.dateSelectorButtonText}>-</Text>
                        </TouchableOpacity>
                        <Text style={styles.dateSelectorValue}>
                          {tempDate.getDate()}
                        </Text>
                        <TouchableOpacity
                          onPress={() => changeDay(1)}
                          style={styles.dateSelectorButton}
                        >
                          <Text style={styles.dateSelectorButtonText}>+</Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Selector de mes */}
                    <View style={styles.dateSelectorColumn}>
                      <Text style={styles.dateSelectorLabel}>Mes</Text>
                      <View style={styles.dateSelectorControls}>
                        <TouchableOpacity
                          onPress={() => changeMonth(-1)}
                          style={styles.dateSelectorButton}
                        >
                          <Text style={styles.dateSelectorButtonText}>-</Text>
                        </TouchableOpacity>
                        <Text style={styles.dateSelectorValue}>
                          {format(tempDate, "MMM", { locale: es })}
                        </Text>
                        <TouchableOpacity
                          onPress={() => changeMonth(1)}
                          style={styles.dateSelectorButton}
                        >
                          <Text style={styles.dateSelectorButtonText}>+</Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Selector de año */}
                    <View style={styles.dateSelectorColumn}>
                      <Text style={styles.dateSelectorLabel}>Año</Text>
                      <View style={styles.dateSelectorControls}>
                        <TouchableOpacity
                          onPress={() => changeYear(-1)}
                          style={styles.dateSelectorButton}
                        >
                          <Text style={styles.dateSelectorButtonText}>-</Text>
                        </TouchableOpacity>
                        <Text style={styles.dateSelectorValue}>
                          {tempDate.getFullYear()}
                        </Text>
                        <TouchableOpacity
                          onPress={() => changeYear(1)}
                          style={styles.dateSelectorButton}
                        >
                          <Text style={styles.dateSelectorButtonText}>+</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>

                  <View style={styles.modalButtons}>
                    <TouchableOpacity
                      onPress={handleCancel}
                      style={styles.modalButton}
                    >
                      <Text style={styles.modalButtonText}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={handleConfirm}
                      style={[styles.modalButton, styles.modalButtonPrimary]}
                    >
                      <Text style={styles.modalButtonText}>Confirmar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>

            <Text style={styles.label}>Número de Celular (10 dígitos)</Text>
            <TextInput
              style={[styles.input, errors.phone ? styles.inputError : null]}
              value={user.phone}
              editable={isEditing}
              keyboardType="numeric"
              maxLength={10}
              onChangeText={(text) => handleInputChange("phone", text)}
            />
            {errors.phone ? (
              <Text style={styles.errorText}>{errors.phone}</Text>
            ) : null}
          </View>

          {/* Botones */}
          {!isEditing ? (
            <TouchableOpacity style={styles.editButton} onPress={handleEdit}>
              <Text style={styles.buttonText}>Editar Perfil</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={handleCancel}
              >
                <Text style={styles.buttonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.buttonText}>Guardar Cambios</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", padding: 20 },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 300,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  profileImage: { width: 120, height: 120, borderRadius: 60, marginBottom: 10 },
  changePhotoText: {
    textAlign: "center",
    color: "#3498db",
    marginBottom: 20,
  },
  infoContainer: { width: "100%" },
  label: { fontSize: 16, fontWeight: "bold", marginTop: 10 },
  input: {
    backgroundColor: "#f0f0f0",
    padding: 10,
    borderRadius: 5,
    fontSize: 16,
    marginTop: 5,
  },
  inputError: {
    borderColor: "red",
    borderWidth: 1,
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: 2,
  },
  editButton: {
    backgroundColor: "#AA39AD",
    width: "100%",
    padding: 10,
    borderRadius: 5,
    marginTop: 20,
  },
  saveButton: {
    backgroundColor: "#65739F",
    width: "48%",
    padding: 10,
    borderRadius: 5,
  },
  cancelButton: {
    backgroundColor: "#674274",
    width: "48%",
    padding: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  buttonContainer: {
    flexDirection: "row",
    marginTop: 20,
    width: "100%",
    justifyContent: "space-between",
  },
  buttonText: { color: "white", fontSize: 16, textAlign: "center" },
  datePickerButton: {
    backgroundColor: "#f0f0f0",
    padding: 15,
    borderRadius: 8,
    marginTop: 5,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  datePickerButtonText: {
    fontSize: 16,
    color: "#180A2E",
  },
  dateText: {
    fontSize: 16,
    color: "#180A2E",
    padding: 15,
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    marginTop: 5,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 20,
    width: "80%",
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#180A2E",
  },
  dateSelectorContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  dateSelectorColumn: {
    flex: 1,
    alignItems: "center",
  },
  dateSelectorLabel: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 5,
    color: "#180A2E",
  },
  dateSelectorControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  dateSelectorButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 2,
  },
  dateSelectorButtonText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#180A2E",
  },
  dateSelectorValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#180A2E",
    minWidth: 30,
    textAlign: "center",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    padding: 10,
    borderRadius: 5,
    backgroundColor: "#f0f0f0",
    marginHorizontal: 5,
    alignItems: "center",
  },
  modalButtonPrimary: {
    backgroundColor: "#AA39AD",
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#180A2E",
  },
});
