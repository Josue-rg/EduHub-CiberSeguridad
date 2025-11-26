import axios from "axios";


const API_URL = `http://192.168.105.68:8080`;


const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

const apiService = {
  get: async (endpoint, params = {}) => {
    try {
      const response = await api.get(endpoint, { params });
      return response.data;
    } catch (error) {
      console.error(`Error en GET ${endpoint}:`, error);
      throw error;
    }
  },
  post: async (endpoint, data = {}) => {
    try {
      console.log(`Enviando POST a ${endpoint}:`, data);
      const response = await api.post(endpoint, data);
      console.log(`Respuesta de ${endpoint}:`, response.data);
      return response.data;
    } catch (error) {
      console.error(`Error en POST ${endpoint}:`, error);
      if (error.response) {
        console.error("Respuesta de error:", error.response.data);
        console.error("Estado HTTP:", error.response.status);
      } else if (error.request) {
        console.error("No se recibió respuesta del servidor");
      }
      throw error;
    }
  },
  put: async (endpoint, data = {}) => {
    try {
      const response = await api.put(endpoint, data);
      return response.data;
    } catch (error) {
      console.error(`Error en PUT ${endpoint}:`, error);
      throw error;
    }
  },
  delete: async (endpoint) => {
    try {
      const response = await api.delete(endpoint);
      return response.data;
    } catch (error) {
      console.error(`Error en DELETE ${endpoint}:`, error);
      throw error;
    }
  },

  // Funciones para la recuperación de contraseña
  sendResetCode: async (email) => {
    try {
      return await apiService.post("/api/auth/send-reset-code", { email });
    } catch (error) {
      console.error("Error al enviar código de recuperación:", error);
      throw error;
    }
  },

  verifyCode: async (code) => {
    try {
      return await apiService.post("/api/auth/verify-code", { code });
    } catch (error) {
      console.error("Error al verificar código:", error);
      throw error;
    }
  },

  resetPassword: async (email, newPassword) => {
    try {
      return await apiService.put("/users/new-password", {
        email,
        newPassword,
      });
    } catch (error) {
      console.error("Error al cambiar contraseña:", error);
      throw error;
    }
  },

  // Nueva función para enviar código usando el backend
  sendEmailJSCode: async (email, code) => {
    try {
      const response = await apiService.post("/api/auth/send-emailjs-code", {
        email,
        code,
        date: new Date().toLocaleDateString(),
      });

      console.log("Respuesta del servidor:", response);
      return response;
    } catch (error) {
      console.error("Error al enviar código:", error);
      throw error;
    }
  },
};

export default api;
export { apiService };
export { API_URL };
