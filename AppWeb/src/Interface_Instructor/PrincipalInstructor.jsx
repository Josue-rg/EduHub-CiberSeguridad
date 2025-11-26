import { useState, useEffect } from "react";
import { CgAbstract, CgAwards, CgProfile } from "react-icons/cg";
import {CgBookmark} from "react-icons/cg";
import {CgAssign} from "react-icons/cg";
import ModalChangePassword_inside from "../Passwords/ModalChangePassword_inside";
import ProfileInstructor from "./PorfileInstructor";
import MyCourses from "./MyCourses";
import MyParticipantes from "./MyParticipantes"
import { useNavigate } from "react-router-dom";
import CreateCourseContent from "./Creation_Courses/CreateCourseContent";
import LogoutButton from '../error/LogoutButton';


const PrincipalInstructor = () => {
  const navigate = useNavigate();
  
  const [activeSection, setActiveSection] = useState("MiPerfil");
  const [ubi, setUbi] = useState("");

  const[isModalChangePasswordinside, setIsModalChangePasswordinside] = useState(false);
  const openModalChangePasswordinside = () => setIsModalChangePasswordinside(true);
  const closeModalChangePasswordinside = () => setIsModalChangePasswordinside(false);

  useEffect(() => {
    if (activeSection === "MiPerfil") {
      setUbi(
        <>
          <h1 className="ubi">Bienvenido Instructor</h1>
        </>
      );
    } else if (activeSection === "Gestiondeparticipantes") {
      setUbi(
        <>
          <h1 className="ubi">Gestión de Participantes</h1>
        </>
      );
    } else if (activeSection === "CrearCurso") {
      setUbi(
        <>
          <h1 className="ubi">Creacion Curso</h1>
        </>
      );
    } else if (activeSection === "MisCursos") {
      setUbi(
        <>
          <h1 className="ubi">Mis Cursos</h1>
        </>
      );
    }
  }, [activeSection]);


  useEffect(() => {
    const checkAuth = () => {
      try {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || !user.roles?.some(role => role.name === "INSTRUCTOR")) {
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
            <CgProfile />  Mi perfil
            </li>

            <p className="gestion">Gestión de Cursos
            </p>
            <hr />

            <li 
              className={`MenuItem ${activeSection === "CrearCurso" ? "active" : ""}`} 
              onClick={() => setActiveSection("CrearCurso")}
            >
            <CgBookmark />  Crear Curso
            </li>

            <li 
              className={`MenuItem ${activeSection === "MisCursos" ? "active" : ""}`} 
              onClick={() => setActiveSection("MisCursos")}
            >
            <CgAssign />  Mis Cursos
            </li>

            <p className="gestion">Gestión de Participantes
            </p>
            <hr />

            <li 
              className={`MenuItem ${activeSection === "Gestiondeparticipantes" ? "active" : ""}`} 
              onClick={() => setActiveSection("Gestiondeparticipantes")}
            >
            <CgAwards />  Participantes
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
          <button className="Btn" onClick={openModalChangePasswordinside}>Cambiar contraseña</button>

          </div>
        </header>

        <main className="Main">
          {activeSection === "MiPerfil" && <ProfileInstructor />}
          {activeSection === "CrearCurso" && <CreateCourseContent /> }
          {activeSection === "MisCursos" && <MyCourses />}
          {activeSection === "Gestiondeparticipantes" && <MyParticipantes/>}
        </main>
      </div>

      <ModalChangePassword_inside isOpen={isModalChangePasswordinside} onClose={closeModalChangePasswordinside}/>
    </div>
  );
};

export default PrincipalInstructor;
