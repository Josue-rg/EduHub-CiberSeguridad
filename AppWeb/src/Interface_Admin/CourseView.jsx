import React, { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import ModalAlertCourse from "./Modals/ModalAlertCourse"; // Ajusta la ruta según tu estructura de carpetas
import { URL_API } from '../constants';

const CoursesView = ({ isOpen, onClose, course, reloadCourses }) => {
  const [previewImageI, setPreviewImageI] = useState(null);
  const [previewImageC, setPreviewImageC] = useState(null);
  const [courseContents, setCourseContents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [isContentExpanded, setIsContentExpanded] = useState(false);
  const [expandedSections, setExpandedSections] = useState({});

  const URL = `${URL_API}/courses/${course?.id}/approved`;
  const URLI = `${URL_API}/users/${course?.instructor?.id}/photo`;
  const COURSE_CONTENTS_URL = `${URL_API}/courseContents/course/${course?.id}`;

  useEffect(() => {
    if (isOpen && course) {
      fetchCourseData();
    }
  }, [isOpen, course]);

  const fetchCourseData = async () => {
    setIsLoading(true);
    try {
      // Fetch course images
      if (course.instructor?.id) {
        try {
          // Primero verificamos si el instructor tiene foto en sus datos
          const userResponse = await fetch(
            `${URL_API}/users/${course.instructor.id}`
          );
          const userData = await userResponse.json();

          if (!userData || !userData.img) {
            setPreviewImageI("/Perfil.png");
          } else {
            // Si el instructor tiene foto, intentamos cargarla
            const photoResponse = await fetch(
              `${URL_API}/users/${course.instructor.id}/photo`
            );

            if (photoResponse.ok) {
              const blob = await photoResponse.blob();
              setPreviewImageI(URL.createObjectURL(blob));
            } else {
              setPreviewImageI("/Perfil.png");
            }
          }
        } catch (error) {
          setPreviewImageI("/Perfil.png");
        }
      }

      if (course?.id) {
        try {
          const responseC = await axios.get(
            `${URL_API}/courses/${course.id}/photo`,
            { responseType: "blob" }
          );
          setPreviewImageC(window.URL.createObjectURL(responseC.data));
        } catch (error) {}
      }

      // Fetch course contents
      const contentsResponse = await axios.get(
        `${URL_API}/courseContents/course/${course?.id}`
      );
      const contents = contentsResponse.data.sort((a, b) =>
        a.sectionNumber === b.sectionNumber
          ? a.chapterNumber - b.chapterNumber
          : a.sectionNumber - b.sectionNumber
      );
      const contentsWithQuestions = await Promise.all(
        contents.map(async (content) => {
          try {
            const questionsResponse = await axios.get(
              `${URL_API}/questions/with-answers/${content.id}`
            );
            return {
              ...content,
              questions: questionsResponse.data || [],
            };
          } catch (error) {
            return {
              ...content,
              questions: [],
            };
          }
        })
      );

      setCourseContents(contentsWithQuestions);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo cargar la información del curso",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const openApproveModal = () => {
    setIsApproveModalOpen(true);
  };

  const closeApproveModal = () => {
    setIsApproveModalOpen(false);
  };

  const handleApproveCourse = async () => {
    try {
      const response = await axios.put(
        `${URL_API}/courses/${course.id}/approved`
      );

      if (response.status === 200) {
        Swal.fire({
          position: "center",
          icon: "success",
          title: "Curso aprobado con éxito",
          showConfirmButton: false,
          timer: 3000,
        });
        reloadCourses();
        onClose();
      }
    } catch (error) {
      Swal.fire({
        position: "center",
        icon: "error",
        title: "Hubo un problema al aprobar el curso",
        showConfirmButton: false,
        timer: 3000,
      });
    }
  };

  const openRejectModal = () => {
    setIsRejectModalOpen(true);
  };

  const closeRejectModal = () => {
    setIsRejectModalOpen(false);
  };

  const handleRejectCourse = async () => {
    // La lógica se maneja en el componente ModalAlertCourse
    // Aquí solo actualizaríamos algún estado en la base de datos si es necesario

    try {
      // Si necesitas mantener un registro de cursos rechazados, puedes agregar esa lógica aquí

      Swal.fire({
        position: "center",
        icon: "success",
        title: "Curso rechazado. Se ha notificado al instructor.",
        showConfirmButton: false,
        timer: 3000,
      });

      reloadCourses();
      onClose();
    } catch (error) {
      Swal.fire({
        position: "center",
        icon: "error",
        title: "Hubo un problema al rechazar el curso",
        showConfirmButton: false,
        timer: 3000,
      });
    }
  };

  const toggleContent = () => {
    setIsContentExpanded(!isContentExpanded);
  };

  const toggleSection = (sectionNum) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionNum]: !prev[sectionNum],
    }));
  };

  if (!isOpen || !course) return null;

  return (
    <div className="modalVista">
      <div
        className="modalVistacontent hide-scrollbar"
        style={{
          maxHeight: "85vh",
          overflowY: "auto",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {/* X para cerrar en la esquina */}
        <div
          className="close-button"
          onClick={onClose}
          style={{
            position: "absolute",
            top: "10px",
            right: "15px",
            fontSize: "24px",
            cursor: "pointer",
            zIndex: 10,
            color: "black",
          }}
        >
          ✕
        </div>

        {isLoading ? (
          <div className="loading-indicator">
            Cargando contenido del curso...
          </div>
        ) : (
          <>
            {/* Información básica del curso */}
            <div className="modalVistaheader">
              <div className="courseVistainfo">
                {previewImageC && (
                  <img
                    src={previewImageC}
                    alt="Portada del curso"
                    className="PortadaVistaIMg"
                  />
                )}
              </div>
              <div>
                <h2>{course.title}</h2>
                <hr className="hrVista" />
                <p>
                  <strong>Fecha Inicio:</strong> {course.dateStart}{" "}
                </p>
                <p>
                  <strong>Fecha Fin:</strong> {course.dateEnd}
                </p>
                <p>
                  <strong>Precio:</strong> ${course.price}
                </p>
                <p>
                  <strong>Descripción:</strong> {course.description}
                </p>
                <p>
                  <strong>Total de cupos:</strong> {course.cupo}
                </p>
              </div>
            </div>

            {/* Información del instructor */}
            <div className="ratingVistainfoAdmin">
              <div>
                {previewImageI && (
                  <img
                    src={previewImageI}
                    alt="Foto del instructor"
                    className="PerfilVistaimage"
                  />
                )}
              </div>
              <div>
                <p className="nombreinstructorStilo">
                  <strong>Instructor:</strong> {course.instructor.name}
                </p>
                <p>
                  <strong>Email:</strong> {course.instructor.email}
                </p>
              </div>
            </div>

            {/* Contenido del curso detallado */}
            <div
              className="curso-contenido-detallado"
              style={{ marginTop: "20px" }}
            >
              <div
                onClick={toggleContent}
                style={{
                  cursor: "pointer",
                  padding: "10px",
                  backgroundColor: "#54345a",
                  color: "white",
                  borderRadius: "4px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <h3 style={{ margin: 0 }}>Contenido del Curso</h3>
                <span>{isContentExpanded ? "▼" : "▶"}</span>
              </div>

              {isContentExpanded && courseContents.length > 0 && (
                <div className="secciones-container">
                  {Array.from(
                    new Set(
                      courseContents.map((content) => content.sectionNumber)
                    )
                  )
                    .sort((a, b) => a - b)
                    .map((sectionNum) => (
                      <div
                        key={`section-${sectionNum}`}
                        className="seccion-container"
                        style={{
                          border: "1px solid #ddd",
                          borderRadius: "8px",
                          padding: "15px",
                          marginBottom: "15px",
                        }}
                      >
                        <div
                          onClick={() => toggleSection(sectionNum)}
                          style={{
                            cursor: "pointer",
                            backgroundColor: "#54345a",
                            color: "white",
                            padding: "10px",
                            borderRadius: "4px",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <h4 style={{ margin: 0 }}>Sección {sectionNum}</h4>
                          <span>
                            {expandedSections[sectionNum] ? "▼" : "▶"}
                          </span>
                        </div>

                        {expandedSections[sectionNum] &&
                          courseContents
                            .filter(
                              (content) => content.sectionNumber === sectionNum
                            )
                            .sort((a, b) => a.chapterNumber - b.chapterNumber)
                            .map((chapter) => (
                              <div
                                key={chapter.id}
                                className="capitulo-container"
                                style={{
                                  border: "1px solid #eee",
                                  borderRadius: "4px",
                                  padding: "10px",
                                  marginBottom: "10px",
                                }}
                              >
                                <h5
                                  style={{
                                    borderBottom: "1px solid #ddd",
                                    paddingBottom: "5px",
                                  }}
                                >
                                  Capítulo {chapter.chapterNumber}:{" "}
                                  {chapter.description}
                                </h5>

                                {/* Video URL */}
                                <div style={{ marginBottom: "10px" }}></div>

                                {/* Preguntas y respuestas */}
                                {chapter.questions &&
                                chapter.questions.length > 0 ? (
                                  <div className="preguntas-container">
                                    <h6 style={{ marginBottom: "10px" }}>
                                      Preguntas:
                                    </h6>
                                    <ul
                                      style={{
                                        listStyleType: "none",
                                        padding: 0,
                                      }}
                                    >
                                      {chapter.questions.map((question) => (
                                        <li
                                          key={question.id}
                                          style={{
                                            marginBottom: "15px",
                                            backgroundColor: "#f9f9f9",
                                            padding: "10px",
                                            borderRadius: "4px",
                                          }}
                                        >
                                          <p>
                                            <strong>Pregunta:</strong>{" "}
                                            {question.questionText}
                                          </p>
                                          <p>
                                            <strong>Respuestas:</strong>
                                          </p>
                                          <ul style={{ marginLeft: "20px" }}>
                                            {question.answers.map((answer) => (
                                              <li
                                                key={answer.id}
                                                style={{
                                                  color: answer.correct
                                                    ? "green"
                                                    : "black",
                                                  fontWeight: answer.correct
                                                    ? "bold"
                                                    : "normal",
                                                }}
                                              >
                                                {answer.answerText}{" "}
                                                {answer.correct && "(Correcta)"}
                                              </li>
                                            ))}
                                          </ul>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                ) : (
                                  <p>Este capítulo no tiene preguntas.</p>
                                )}
                              </div>
                            ))}
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Botones de acción */}
            <div
              className="botones-accion"
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "20px",
                paddingTop: "15px",
                borderTop: "1px solid #ddd",
              }}
            >
              <button
                className="btn-rechazar"
                onClick={openRejectModal}
                style={{
                  backgroundColor: "#dc3545",
                  color: "white",
                  padding: "10px 15px",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                No Aprobar
              </button>

              <button
                className="btn-aprobar"
                onClick={openApproveModal}
                style={{
                  backgroundColor: "#28a745",
                  color: "white",
                  padding: "10px 15px",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Aprobar Curso
              </button>
            </div>
          </>
        )}
      </div>

      {/* Modal de aprobación */}
      {isApproveModalOpen && (
        <ModalAlertCourse
          isOpen={isApproveModalOpen}
          onClose={closeApproveModal}
          onConfirm={handleApproveCourse}
          message="Aprobar Curso"
          course={course}
          instructor={course.instructor}
          action="aprobado"
        />
      )}

      {/* Modal de rechazo */}
      {isRejectModalOpen && (
        <ModalAlertCourse
          isOpen={isRejectModalOpen}
          onClose={closeRejectModal}
          onConfirm={handleRejectCourse}
          message="Motivo de Rechazo"
          course={course}
          instructor={course.instructor}
          action="rechazado"
        />
      )}
    </div>
  );
};

export default CoursesView;
