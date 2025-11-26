import "./Admin.css";
import { CgProfile } from "react-icons/cg";
import {CgBookmark} from "react-icons/cg";
import {CgAssign} from "react-icons/cg";
import { useState, useEffect } from "react";
import ParticipantManagement from "./ParticipantManagement";
import InstructorManagement from "./InstructorManagement";
import CourseManagement from "./CoursesManagement";
import PerfilAdmin from "./PerfilAdmin";
import ModalChangePassword_inside from "../Passwords/ModalChangePassword_inside";
import { useNavigate } from "react-router-dom";
import { PiStudent } from "react-icons/pi";
import LogoutButton from '../error/LogoutButton';


const PrincipalAdmin = () => {

  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("MiPerfil");
  const [ubi, setUbi] = useState("");

  const[isModalChangePassword_inside, setIsModalChangePassword_inside] = useState(false);

  const openModalChangePassword_inside = () => setIsModalChangePassword_inside(true);
  const closeModalChangePassword_inside = () => setIsModalChangePassword_inside(false);

  useEffect(() => {
    if (activeSection === "MiPerfil") {
      setUbi(
        <>
          <h1 className="ubi">Bienvenido Administrador</h1>
        </>
      );
    } else if (activeSection === "GestionInstructores") {
      setUbi(
        <>
          <h1 className="ubi">Gestión de Instructores</h1>
        </>
      );
    } else if (activeSection === "GestionCursos") {
      setUbi(
        <>
          <h1 className="ubi">Gestión de Cursos</h1>
        </>
      );
    } else if (activeSection === "GestionParticipantes") {
      setUbi(
        <>
          <h1 className="ubi">Gestión de Participantes</h1>
        </>
      );
    }
  }, [activeSection]);

  useEffect(() => {
    const checkAuth = () => {
      try {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || !user.roles?.some(role => role.name === "ADMIN")) {
          navigate('/', { replace: true });
        }
      } catch (e) {
        navigate('/', { replace: true });
      }
    };

    checkAuth();
    const handlePopState = (e) => {
      checkAuth();
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [navigate]);


  return (
    <div className="Cuerpo">
      {/* Menú lateral */}
      <nav className="menu">
        <div className="ContentMenu">
          <div className="TitleImg">
            <img className="logoMenu" src="public/EduHub.jpeg" alt="LogoMenu" />
            <h1 className="empresa">EduHub</h1>
          </div>

          <ul className="Lista">
            <p className="casa">Casa
            </p>

            <hr />

            <li 
              className={`MenuItem ${activeSection === "MiPerfil" ? "active" : ""}`} 
              onClick={() => setActiveSection("MiPerfil")}
            >
            <CgProfile /> Mi perfil
            </li>

            <p className="gestion">Gestión
            </p>
            
            <hr />

            <li 
              className={`MenuItem ${activeSection === "GestionInstructores" ? "active" : ""}`} 
              onClick={() => setActiveSection("GestionInstructores")}
            >
            <CgBookmark /> Gestión de Instructores
            </li>
            <li 
              className={`MenuItem ${activeSection === "GestionCursos" ? "active" : ""}`} 
              onClick={() => setActiveSection("GestionCursos")}
            >
            <CgAssign/>  Gestión de Cursos
            </li>
            <li 
              className={`MenuItem ${activeSection === "GestionParticipantes" ? "active" : ""}`} 
              onClick={() => setActiveSection("GestionParticipantes")}
            >
            <PiStudent />  Gestión de Participantes
            </li>
          </ul>
        </div>
      </nav>

      {/* Contenido principal */}
      <div className="Contenido">
        <header className="Header">
          <div style={{ display: "flex" }}>
            {ubi}
          </div>
          <div>
          <LogoutButton/>
          <button className="Btn"onClick={openModalChangePassword_inside}>Cambiar contraseña</button>
          </div>
        </header>

        <main className="Main">
          {activeSection === "MiPerfil" && <PerfilAdmin />}
          {activeSection === "GestionInstructores" && <InstructorManagement />}
          {activeSection === "GestionCursos" && <CourseManagement />}
          {activeSection === "GestionParticipantes" && <ParticipantManagement />}
        </main>
      </div>

      <ModalChangePassword_inside isOpen={isModalChangePassword_inside} onClose={closeModalChangePassword_inside}/>
    </div>
  );
};

export default PrincipalAdmin;
