import React, { useState } from "react";
import "./App.css";
import "./LandingPage.css";
import ModalLogin from "./Login/ModalLogin";
import ModalRegisterInstructor from "./Login/ModalRegisterInstructor";

export default function LandingPage() {
  const [isModalOpenLogin, setIsModalOpenLogin] = useState(false);
  const [isModalOpenInstructor, setIsModalOpenInstructor] = useState(false);

  const openModalLogin = () => setIsModalOpenLogin(true);
  const closeModalLogin = () => setIsModalOpenLogin(false);

  const openModalInstructor = () => setIsModalOpenInstructor(true);
  const closeModalInstructor = () => setIsModalOpenInstructor(false);

  const scrollToSection = (id) => {
    const section = document.getElementById(id);
    section.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <div className="pageApp">
        <header className="headerApp">
          {/* Navegación a la izquierda */}
          <div>
            <button className="Apptext" onClick={() => scrollToSection("quienes-somos")}>
              ¿Quiénes somos?
            </button>
            <button className="Apptext" onClick={() => scrollToSection("contactos")}>
              Contactos
            </button>
          </div>

          {/* Botones y logo a la derecha */}
          <div className="botonesiniciocrear">
            <button
              id="loginApp"
              name="loginApp"
              className="loginApp"
              onClick={openModalLogin}
            >
              Iniciar sesión
            </button>
            <button
              id="create_account_App"
              name="create_account_App"
              className="create_account_App"
              onClick={openModalInstructor}>
              Registrarse
            </button>
            <img className="logoApp" src="public/EduHub.jpeg" alt="Logo" />
          </div>
        </header>

        <main className="mainApp">
          <section className="inicioApp">
            <h2 className="Apptitulo1">El camino al éxito comienza aquí</h2>
            <p className="Apptext1">
              "Bienvenido a la plataforma donde transformarás tu potencial en éxito. Descubre cursos en línea diseñados por expertos, adaptados a tu ritmo y enfocados en tus metas. Aprende, crece y certifica tus habilidades desde cualquier lugar del mundo. Tu futuro comienza aquí."</p>
            <button className="AppEmpieza_Ahora" onClick={openModalLogin}>Empieza ahora</button>
            <p className="Apptext2">
              "Conocimiento al alcance de tu mano ¿Estás listo para aprender?"
            </p>
            <hr className="hrApp" />
          </section>

          <section id="quienes-somos" className="Quines_somos">
            <div className="who">
              <h2 className="Apptitulo2">¿Quiénes somos?</h2>
              <p className="Apptext3">
                "Somos una plataforma de aprendizaje en línea diseñada para transformar vidas a través del conocimiento. Con cursos impartidos por expertos, accesibles desde cualquier lugar y adaptados a tus necesidades, buscamos empoderarte con habilidades que marquen la diferencia en tu vida personal y profesional. Nuestra pasión es conectar a estudiantes y educadores de todo el mundo para construir un futuro lleno de posibilidades."</p>
            </div>
          </section>

          <section id="contactos" className="contact">
            <img className="lugar" src="public/Lugar.png" alt="Ubicación" />
          </section>
        </main>

        <footer className="landingpagefooter">
          <div className="Appaddress">
            <p>Dirección:</p>
            <li>Emiliano Zapata, Morelos, México</li>
            <p>Teléfono:</p>
            <li>Oficinas: 777 666 4321</li>
            <li>WhatsApp: 777 089 4563</li>
          </div>
        </footer>

        <ModalLogin isOpen={isModalOpenLogin} onClose={closeModalLogin} />
        <ModalRegisterInstructor isOpen={isModalOpenInstructor} onClose={closeModalInstructor} />
      </div>
    </>
  );
}