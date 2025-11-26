import React, { useState, useEffect } from "react";
import emailjs from "@emailjs/browser";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Password.css";
import ModalChangePassword_VerificationCode from "./ModalRecoverPassword_VerificationCode";
import { URL_API } from '../constants';

const ModalRecoverPassword_gmail = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [isCodeSent, setIsCodeSent] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setEmail("");
      setVerificationCode("");
      setIsCodeSent(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const generateCode = () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
  };

  const handleSendCode = async () => {
    try {
      const response = await axios.get(`${URL_API}/users/emails`);
      const emails = response.data;

      const emailExists = emails.includes(email);

      if (!emailExists) {
        toast.info("Este correo aún no está registrado.");
        return;
      }

      const code = generateCode();
      setVerificationCode(code);

      const emailParams = {
        to_email: email,
        code: code,
        date: new Date().toLocaleDateString(),
      };

      await emailjs.send(
        "service_codeverification",
        "template_gvrpv1k",
        emailParams,
        "JCHREq9pAdpSIUHTz"
      );

      toast.success("¡Código enviado correctamente!");

      setIsCodeSent(true);
    } catch (error) {
      toast.error("Ocurrió un error. Intente nuevamente.");
    }
  };

  // Función para manejar cuando se cierra el modal de verificación
  const handleVerificationClose = () => {
    setIsCodeSent(false);
    onClose();
  };

  return (
    <>
      {!isCodeSent ? (
        <div className="modal-overlay">
          <div className="modal-content-recuperar">
            <div className="RecuperarContraseñaGmail">
              <h2 className="tituloModalRegister">Recuperar Contraseña</h2>
              <p className="parafoGmail">
                Ingrese su correo electrónico para recuperar su cuenta
              </p>
              <input
                className="ingresarGmailRecuperar"
                type="email"
                placeholder="Ingrese su correo electrónico"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <div className="botonesCC">
                <button
                  className="btnContinuarRecuperar"
                  onClick={handleSendCode}
                >
                  Continuar
                </button>
                <button className="btnCancelarRecuperar" onClick={onClose}>
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <ModalChangePassword_VerificationCode
          isOpen={true}
          onClose={handleVerificationClose}
          expectedCode={verificationCode}
          email={email}
        />
      )}
    </>
  );
};

export default ModalRecoverPassword_gmail;
