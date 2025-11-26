import { useState, useEffect } from "react"
import CoursesPublished from "./CoursesPublished";
import CoursesOnHold from "./CoursesOnHold";
import CoursesStop from "./CoursesStop";

const MyCourses = () => {

  const [activeSection, setActiveSection] = useState("CursosPublicados");
  
  return(
    
    <div>
      {/*Dentro el main poner todo lo necesario para la interfaz y la interacion con el usuario*/}
          <main className="CursoMain">
            <div className="Superior">
              <div>
              <button 
                className={`BtnSuperior ${activeSection === "CursosPublicados" ? "active" : ""}`}
                onClick={() => setActiveSection("CursosPublicados")}>
                  Cursos Publicados
              </button>

              </div>
              <div>
              <button className={`BtnSuperior ${activeSection === "CursosPausados" ? "active" : ""}`}
                onClick={() => setActiveSection("CursosPausados")}>
                Cursos Finalizados
              </button>
              </div>

              <div>
              <button className={`BtnSuperior ${activeSection === "CursosenEspera" ? "active" : ""}`}
                onClick={() => setActiveSection("CursosenEspera")}>
                Cursos en Espera
              </button>
              </div>
            </div>
            

            <div className="Medio">                            
              {activeSection === "CursosPublicados" && <CoursesPublished />}
              {activeSection === "CursosPausados" && <CoursesStop/>}
              {activeSection === "CursosenEspera" && <CoursesOnHold/>}
            </div>

          </main>
        
      </div>
  )
};

export default MyCourses;