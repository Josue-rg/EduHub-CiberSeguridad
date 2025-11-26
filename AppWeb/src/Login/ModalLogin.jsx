import React, { useState } from "react";
import Axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import ModalRecoverPassword_gmail from "../Passwords/ModalRecoverPassword_gmail";
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import ModalRegisterInstructor from "./ModalRegisterInstructor";
import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { URL_API } from '../constants';

let userId = null;

const ModalLogin = ({ isOpen, onClose }) => {
  const schema = yup.object().shape({
    email: yup.string().required("El correo es requerido").email("Formato de email incorrecto"),
    pass: yup.string().required("La contraseña es requerida")
  });

  const [isModalOpenInstructor, setIsModalOpenInstructor] = useState(false);
  const [isModalOpenGmail, setIsModalOpenGmail] = useState(false);
  
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema)
  });

  const openModalInstructor = () => setIsModalOpenInstructor(true);
  const closeModalInstructor = () => setIsModalOpenInstructor(false);

  const handleLogin = async (data) => {
    const { email, pass } = data;

    try {
        const emailsResponse = await Axios.get(`${URL_API}/users/emails`);
        if (!emailsResponse.data.includes(email)) {
            toast.error("Los datos ingresados son incorrectos");
            return;
        }

        const userResponse = await Axios.get(`${URL_API}/users/email/${email}`);
        const userData = userResponse.data;

        if (userData.password !== pass) {
            toast.error("Los datos ingresados son incorrectos");
            return;
        }

        try {
            const loginResponse = await Axios.post(`${URL_API}/users/login`, {
                email,
                password: pass,
            });

            localStorage.setItem("user", JSON.stringify(loginResponse.data));
            localStorage.setItem("userId", loginResponse.data.id);

            if (loginResponse.data.roles?.some(role => role.name === "ADMIN")) {
                navigate("/admin");
            } else if (loginResponse.data.roles?.some(role => role.name === "INSTRUCTOR")) {
                navigate("/instructor");
            } else {
                navigate("/dashboard");
            }

        } catch (loginError) {
            if (loginError.response?.status === 403) {
                toast.warn("Tu cuenta se encuentra inactiva");
            } else {
                toast.error("“Los datos ingresados son incorrectos”.");
                console.error("Login error:", loginError);
            }
            return;
        }

    } catch (error) {
        toast.error("Error en el proceso de login");
        console.error("Error general:", error);
    }
};

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <ToastContainer />
      <div className="modal-content-login">
        <div>
          <img className="imgEduhub" src="/EduHub.jpeg" alt="Logo EduHub" />
        </div>
  
        <div className="ContenidoLogin">
          <div className="IniciarSesion">
            <h2 className="iniciarsesionModalLogin">Iniciar sesión</h2>
  
            <form className="ingresarDatos" onSubmit={handleSubmit(handleLogin)}>
              <p className="parrafosmodalgmail">Correo electrónico</p>
              <input
                className="ingresar"
                type="email"
                placeholder="Ingresa tu correo electrónico"
                {...register("email")}
              />
              <p className="error-message">{errors.email?.message}</p>
  
              <p className="parrafosmodalgmail">Contraseña</p>
              <input
                className="ingresar"
                type="password"
                placeholder="Ingresa tu contraseña"
                {...register("pass")}
              />
              <p className="error-message">{errors.pass?.message}</p>
              <button className="btnIniciarSesion" type="submit">
                Iniciar Sesión
              </button>
            </form>
  
            <div>
              <button 
                className="contraseñaolvidada" 
                onClick={() => setIsModalOpenGmail(true)}
              >
                ¿Olvidaste tu contraseña?
              </button>
              <p>¿No tienes una cuenta?</p>
              <button 
                className="registrarse" 
                onClick={openModalInstructor}
              >
                Registrarse
              </button>
            </div>
          </div>
        </div>
  
        <button onClick={onClose} className="btnx">x</button>
  
        {/* Modal de registro de instructor */}
        <ModalRegisterInstructor 
          isOpen={isModalOpenInstructor} 
          onClose={closeModalInstructor} 
        />
        
        {/* Modal de recuperación de contraseña */}
        <ModalRecoverPassword_gmail 
          isOpen={isModalOpenGmail} 
          onClose={() => setIsModalOpenGmail(false)} 
        />
  
      </div>
    </div>
  );
  
};

export default ModalLogin;
