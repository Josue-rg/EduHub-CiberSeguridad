import React, { useState, useEffect } from "react";
import ModalChangePassword_outside from "./ModalChangePassword_outside"; 
import "./Password.css";
import { toast } from 'react-toastify';

const ModalChangePassword_VerificationCode = ({ isOpen, onClose, expectedCode, email }) => {
  const [code, setCode] = useState("");
  const [isCodeVerified, setIsCodeVerified] = useState(false);

  // Limpiar el estado cuando el modal se cierra
  useEffect(() => {
    if (!isOpen) {
      setCode("");
      setIsCodeVerified(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleVerifyCode = () => {
    if (code === expectedCode) {
      toast.info("Código verificado correctamente");
      setIsCodeVerified(true);
    } else {
      toast.error("Código incorrecto");
    }
  };

  // Función para manejar el cierre del componente de cambio de contraseña
  const handlePasswordChangeClose = () => {
    setIsCodeVerified(false);
    onClose();
  };

  if (isCodeVerified) {
    return (
      <ModalChangePassword_outside 
        isOpen={true} 
        onClose={handlePasswordChangeClose}
        email={email}
      />
    );
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content-Code">
        <div className="VerificarCode">
          <h2 className="VerificarModalCode">Verificación de Contraseña</h2>
          <p className="parafoCode">Ingrese el código de verificación enviado a su correo</p>
          <input
            className="ingresarCode"
            type="text"
            placeholder="Ingrese el código"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <div className="botonesCCCode">
            <button className="btnContinuarCode" onClick={handleVerifyCode}>Continuar</button>
            <button className="btnCancelarCode" onClick={onClose}>Cancelar</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModalChangePassword_VerificationCode;