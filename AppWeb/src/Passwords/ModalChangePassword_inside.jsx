import React, { useState, useEffect } from "react";
import axios from "axios";
import "../Passwords/Password.css";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { URL_API } from '../constants';

const ModalChangePassword_inside = ({ isOpen, onClose }) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [userId, setUserId] = useState(null);

  // 🔹 Efecto para cargar el ID del usuario desde localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUserId(parsedUser.id);
    }
  }, []);

  // 🔹 Efecto para limpiar los campos cuando se cierra el modal
  useEffect(() => {
    if (!isOpen) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChangePassword = async () => {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d]+$/; // Solo permite letras y numeros

    if (!userId) {
      toast.error("Error: No se pudo identificar al usuario.");
      return;
    }

    // Verificar campos vacíos
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.warning("Por favor completa todos los campos.");
      return;
    }

    // Verificar que la nueva contraseña no sea igual a la actual
    if (currentPassword === newPassword) {
      toast.warning("La nueva contraseña debe ser diferente a la actual.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.warning("Las contraseñas nuevas no coinciden.");
      return;
    }

    if (newPassword.length < 8) {
      toast.warning("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (!passwordRegex.test(newPassword)) {
      toast.warning("La contraseña debe contener al menos una letra mayúscula, una minúscula y un número sin carácteres especiales.");
      return;
    }

    try {
      const response = await axios.put(`${URL_API}/users/${userId}/change-password`, {
        currentPassword,
        newPassword,
      });

      // Mostrar el mensaje de éxito y esperar un momento antes de cerrar el modal
      toast.success(response.data.message || "Contraseña cambiada exitosamente");
      
      // Esperar un breve momento para que el usuario vea el toast antes de cerrar el modal
      setTimeout(() => {
        onClose();
      }, 2000);
      
    } catch (error) {
      toast.error(error.response?.data?.message || "Error al cambiar la contraseña.");
    }
  };

  return (
    <>
      <div className="modal-overlay">
        <div className="modal-content-password">
          <div className="Password">
            <div className="titulopass">
              <h2 className="textoPass">Cambiar Contraseña</h2>
            </div>
            <div>
            <p className="parrafospass">Contraseña actual</p>
            <input 
              className="ingresarpass" 
              type="password" 
              placeholder="Contraseña" 
              value={currentPassword} 
              onChange={(e) => setCurrentPassword(e.target.value)} 
            />
            <p className="parrafospass">Contraseña nueva</p>
            <input 
              className="ingresarpass" 
              type="password" 
              placeholder="Contraseña" 
              value={newPassword} 
              onChange={(e) => setNewPassword(e.target.value)} 
            />
            <p className="parrafospass">Confirmar contraseña nueva</p>
            <input 
              className="ingresarpass" 
              type="password" 
              placeholder="Contraseña" 
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.target.value)} 
            />
            
            <button className="Cambiarpass" onClick={handleChangePassword}>Cambiar</button>
            <button className="Cambiarpass" onClick={onClose}>Cerrar</button>
            </div>  
          </div>
        </div>
      </div>
      {/* ToastContainer fuera del modal-overlay para asegurar que no se vea afectado por estilos del modal */}
      <ToastContainer 
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </>
  );
};

export default ModalChangePassword_inside;