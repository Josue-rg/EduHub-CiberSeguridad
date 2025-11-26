import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Password.css";
import ModalLogin from "../Login/ModalLogin";
import { toast } from 'react-toastify';
import { URL_API } from '../constants';

const ModalChangePassword_outside = ({ isOpen, onClose, email }) => {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showLogin, setShowLogin] = useState(false);

  // Limpiar el estado cuando el modal se cierra
  useEffect(() => {
    if (!isOpen) {
      setNewPassword("");
      setConfirmPassword("");
      setShowLogin(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      toast.info("Las contraseñas no coinciden.");
      return;
    }
    
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d]+$/;

    if (newPassword.length < 8) {
      toast.info("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (!passwordRegex.test(newPassword)) {
      toast.info("La contraseña debe contener al menos una letra mayúscula, una minúscula y un número");
      return;
    }

    if (confirmPassword.length < 8) {
      toast.info("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    
    if (!passwordRegex.test(confirmPassword)) {
      toast.info("La contraseña debe contener al menos una letra mayúscula, una minúscula y un número");
      return;
    }

    try {
      const response = await axios.get(`${URL_API}/users`);
      const users = response.data;
      const user = users.find((u) => u.email === email);
      const userId = user.id;
      await axios.put(`${URL_API}/users/${userId}/reset-password`, {
        newPassword: newPassword
      });

      toast.success("Contraseña cambiada con éxito", { position: "center" });
      localStorage.removeItem("resetEmail");
      onClose();
      setShowLogin(true);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCancel = () => {
    localStorage.removeItem("resetEmail");
    onClose();
    setShowLogin(true);
  };

  return (
    <>
      <div className="modal-overlay">
        <div className="modal-content-password">
          <div className="Password">
            <div className="titulopass">
              <h2 className="textoPass">Cambiar Contraseña</h2>
            </div>
            <p className="parrafospass">Contraseña nueva</p>
            <input
              className="ingresarpass"
              type="password"
              placeholder="Nueva Contraseña"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <p className="parrafospass">Confirmar contraseña</p>
            <input
              className="ingresarpass"
              type="password"
              placeholder="Confirmar Contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <div className="button-container">
              <button className="Cambiarpass confirm-btn" onClick={handleChangePassword}>
                Confirmar
              </button>
              <button className="Cambiarpass cancel-btn" onClick={handleCancel}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      </div>

      {showLogin && <ModalLogin isOpen={true} onClose={() => setShowLogin(false)} />}
    </>
  );
};

export default ModalChangePassword_outside;