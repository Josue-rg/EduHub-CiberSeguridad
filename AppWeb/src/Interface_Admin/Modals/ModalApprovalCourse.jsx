import React, { useState, useEffect } from "react";
import axios from "axios";
import CoursesView from "../CourseView";
import "../Admin.css";
import { URL_API } from '../../constants';

const ModalApprovalCourse = ({ isOpen, onClose }) => {
  const [cursos, setCursos] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [coursesPerPage] = useState(4);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const URL = `${URL_API}/courses/pending`;

  const loadCourses = () => {
    setLoading(true);
    setError(null);

    axios
      .get(URL)
      .then((response) => {
        setCursos(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error al obtener los cursos pendientes:", error);
        setError("No se pudieron cargar los cursos. Intente nuevamente.");
        setLoading(false);
      });
  };

  // Este efecto se ejecuta cuando el modal se abre
  useEffect(() => {
    if (isOpen) {
      loadCourses();
    }
  }, [isOpen]);

  const handleViewCourse = (curso) => {
    setSelectedCourse(curso);
  };

  // Esta función se ejecutará cuando un curso sea aprobado o rechazado
  const handleCourseActionCompleted = () => {
    // Cerrar el detalle del curso
    setSelectedCourse(null);
    
    // Recargar la lista de cursos pendientes
    loadCourses();
    
    // Volver a la primera página si no hay suficientes cursos para mantener la página actual
    if (cursos.length <= coursesPerPage && currentPage > 1) {
      setCurrentPage(1);
    }
  };

  const indexOfLastCourse = currentPage * coursesPerPage;
  const indexOfFirstCourse = indexOfLastCourse - coursesPerPage;
  const currentCourses = cursos.slice(indexOfFirstCourse, indexOfLastCourse);
  const totalPages = Math.ceil(cursos.length / coursesPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const closeModal = () => {
    onClose();
    setSelectedCourse(null); // Cerrar el modal de CourseView cuando se cierra el modal principal
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h2 className="modal-title">Aprobar Cursos</h2>
        </div>

        <p className="modal-subtitle">Ver el curso para aprobarlo</p>

        {loading ? (
          <div style={{ textAlign: "center" }}>Cargando cursos...</div>
        ) : error ? (
          <div style={{ textAlign: "center", color: "red" }}>{error}</div>
        ) : (
          <div className="course-list">
            {currentCourses.length > 0 ? (
              currentCourses.map((curso) => (
                <div key={curso.id} className="course-item">
                  <div className="course-title">{curso.title}</div>
                  <button
                    className="course-action"
                    onClick={() => handleViewCourse(curso)}
                  >
                    Ver
                  </button>
                </div>
              ))
            ) : (
              <div style={{ textAlign: "center", margin: "20px 0" }}>
                No hay cursos pendientes de aprobación.
              </div>
            )}
          </div>
        )}

        {!loading && !error && cursos.length > 0 && (
          <div className="pagination">
            <button
              className="pagination-btn"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Anterior
            </button>

            {Array.from({ length: totalPages }, (_, index) => (
              <button
                key={index + 1}
                onClick={() => handlePageChange(index + 1)}
                className={`pagination-number ${currentPage === index + 1 ? "active" : ""}`}
              >
                {index + 1}
              </button>
            ))}

            <button
              className="pagination-btn"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages || totalPages === 0}
            >
              Siguiente
            </button>
          </div>
        )}

        <button 
          onClick={closeModal} 
          className="btn-close"
        >
          Cerrar
        </button>
      </div>

      {selectedCourse && (
        <CoursesView
          isOpen={Boolean(selectedCourse)}
          onClose={() => setSelectedCourse(null)} // Al cerrar el modal de CourseView
          course={selectedCourse}
          reloadCourses={handleCourseActionCompleted} // Pasamos la nueva función de recarga
        />
      )}
    </div>
  );
};

export default ModalApprovalCourse;