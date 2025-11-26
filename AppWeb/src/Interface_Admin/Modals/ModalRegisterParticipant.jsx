import React, { useState } from "react";
import axios from "axios";
import "../Admin.css";
import "../../Login/Login.css";
import { URL_API } from '../../constants';

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ModalRegisterParticipant = ({ isOpen, onClose }) => {
  const [name, setName] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!name || !birthdate || !phone || !email || !password) {
      toast.warning("Por favor completa todos los campos");
      return;
    }

    const birthdateObj = new Date(birthdate);
    const age = new Date().getFullYear() - birthdateObj.getFullYear();
    const month = new Date().getMonth() - birthdateObj.getMonth();
    const day = new Date().getDate() - birthdateObj.getDate();

    if (age < 18 || (age === 18 && (month < 0 || (month === 0 && day < 0)))) {
      toast.warning("Debes tener al menos 18 años para registrarte.");
      return;
    }
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phone)) {
      toast.warning("El telefono debe tener al menos 10 digitos del 0 al 9");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.warning("El formato de email es invalido");
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d]+$/; // Solo permite letras y numeros
    if (password.length < 8) {
      toast.warning("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (!passwordRegex.test(password)) {
      toast.warning(
        "La contraseña debe contener al menos una letra mayúscula, una minúscula y un número"
      );
      return;
    }

    try {
      setLoading(true);

      // Obtener todos los usuarios una sola vez
      const usersResponse = await axios.get(`${URL_API}/users/all`);
      const existingUsers = usersResponse.data;

      // Verificar si el correo existe
      const emailExists = existingUsers.some(
        (user) => user.email.toLowerCase() === email.toLowerCase()
      );
      if (emailExists) {
        toast.warning("El correo ya se encuentra registrado");
        setLoading(false);
        return;
      }

      // Verificar si el teléfono existe
      const phoneExists = existingUsers.some((user) => user.phone === phone);
      if (phoneExists) {
        toast.warning("El teléfono ya se encuentra registrado");
        setLoading(false);
        return;
      }

      const userData = {
        id: null,
        name,
        email,
        birthdate,
        phone,
        password,
        status: true,
        roles: [
          {
            id: 3,
            name: "Participant",
          },
        ],
      };

      const response = await axios.post(
        `${URL_API}/users/save/student`,
        userData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 200 || response.status === 201) {
        toast.success("Participante registrado correctamente");

        // Limpiar los campos y cerrar el modal
        setName("");
        setBirthdate("");
        setPhone("");
        setEmail("");
        setPassword("");
        onClose(); // Cerrar el modal en lugar de recargar la página
      } else {
        toast.error("Error al registrar el usuario. Intenta nuevamente.");
      }
    } catch (error) {
      console.error("Error al registrar el usuario:", error);

      if (error.response) {
        const errorMessage =
          error.response.data.message || "Error en el registro";

        if (errorMessage.toLowerCase().includes("correo ya existe")) {
          toast.warning("El correo ya se encuentra registrado.");
        } else {
          toast.error(errorMessage);
        }
      } else {
        toast.error("Error al conectar con el servidor. Intenta nuevamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content-register">
        <div className="fromr">
          <div className="CrearCuenta">
            <div>
              <h3 className="iniciarsesionModalRegistrar">
                Registro de Participante
              </h3>
            </div>
            <div className="form-regis">
              <form onSubmit={handleRegister}>
                <label className="input-label">Nombre y Apellidos</label>
                <input
                  className="ingresarRegistrar"
                  type="text"
                  placeholder="Nombres/Apellidos"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <label className="input-label">Fecha de nacimiento</label>
                <input
                  className="ingresarRegistrar"
                  type="date"
                  value={birthdate}
                  onChange={(e) => setBirthdate(e.target.value)}
                />
                <label className="input-label">Número de celular</label>
                <input
                  className="ingresarRegistrar"
                  type="tel"
                  placeholder="Numero de celular"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <label className="input-label">Correo electrónico</label>
                <input
                  className="ingresarRegistrar"
                  type="email"
                  placeholder="Ingresa tu correo electrónico"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <label className="input-label">Contraseña</label>
                <input
                  className="ingresarRegistrar"
                  type="password"
                  placeholder="Ingresa tu contraseña (más de 8 carácteres)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  className="btnRegistarse"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Registrando..." : "Registrar"}
                </button>
                <button className="btnCerrar" onClick={onClose}>
                  Cerrar
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

export default ModalRegisterParticipant;
