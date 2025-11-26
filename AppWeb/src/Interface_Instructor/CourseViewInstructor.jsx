import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Swal from "sweetalert2";
import { URL_API } from '../constants';

// Estilos para ocultar la barra de desplazamiento
const hideScrollbarStyle = {
  scrollbarWidth: "none" /* Firefox */,
  msOverflowStyle: "none" /* IE and Edge */,
};

const renderStars = (rating) => {
  const fullStars = Math.floor(rating);
  const halfStars = rating % 1 >= 0.5 ? 1 : 0;
  const emptyStars = 5 - fullStars - halfStars;
  return (
    <>
      {Array(fullStars)
        .fill()
        .map((_, i) => (
          <span key={`full-${i}`}>★</span>
        ))}
      {halfStars === 1 && <span key="half">☆</span>}
      {Array(emptyStars)
        .fill()
        .map((_, i) => (
          <span key={`empty-${i}`}>☆</span>
        ))}
    </>
  );
};

const CourseViewInstructor = ({ isOpen, onClose, course, isLoading: externalLoading, onLoadComplete }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [instructorRating, setInstructorRating] = useState(0);
  const [coursePhoto, setCoursePhoto] = useState(null);
  const [previewImageI, setPreviewImageI] = useState(null);
  const [isApproved, setIsApproved] = useState(course?.approved || false);
  const [editForm, setEditForm] = useState({
    title: course?.title || "",
    price: course?.price || "",
    dateStart: course?.dateStart || "",
    dateEnd: course?.dateEnd || "",
  });
  const [initialFormState, setInitialFormState] = useState({});
  const [showEditForm, setShowEditForm] = useState(false);
  const [isFormChanged, setIsFormChanged] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [studentNames, setStudentNames] = useState({});

  useEffect(() => {
    if (!course) return;
    
    // Inicializar el estado de carga
    setIsLoading(true);

    // Inicializar el formulario de edición con los datos del curso
    const initialData = {
      title: course.title || "",
      price: course.price || "",
      dateStart: course.dateStart || "",
      dateEnd: course.dateEnd || "",
    };

    setEditForm(initialData);
    setInitialFormState(initialData);
    setIsApproved(course.approved || false);

    // Fetch Instructor Photo
    const fetchInstructorPhoto = async () => {
      try {
        // Primero verificamos si el instructor tiene foto en sus datos
        const userResponse = await axios.get(
          `${URL_API}/users/${course.instructor.id}`
        );
        const userData = userResponse.data;

        if (!userData || !userData.img) {
          setPreviewImageI("/Perfil.png");
          return;
        }

        // Si el instructor tiene foto, intentamos cargarla
        const photoResponse = await axios.get(
          `${URL_API}/users/${course.instructor.id}/photo`,
          {
            responseType: "blob",
          }
        );

        if (photoResponse.data) {
          setPreviewImageI(window.URL.createObjectURL(photoResponse.data));
        } else {
          setPreviewImageI("/Perfil.png");
        }
      } catch (error) {
        setPreviewImageI("/Perfil.png");
      }
    };

    // Fetch Reviews
    const fetchReviews = async () => {
      try {
        // Obtener todas las reseñas y filtrar por el curso actual
        const response = await axios.get(
          `${URL_API}/course-reviews/all`
        );

        // Verificar que la respuesta sea un array
        const allReviews = Array.isArray(response.data) ? response.data : [];

        // Filtrar las reseñas para este curso
        const reviewsData = allReviews.filter(
          (review) => review.courseId === course.id
        );

        setReviews(reviewsData);

        // Calcular la calificación promedio
        const avgRating = reviewsData.length
          ? reviewsData.reduce((acc, review) => acc + review.rating, 0) /
            reviewsData.length
          : 5;
        setInstructorRating(avgRating);

        // Los nombres de los estudiantes ya vienen incluidos en las reseñas
        const names = {};
        reviewsData.forEach((review) => {
          if (review.studentId && review.studentName) {
            names[review.studentId] = review.studentName;
          }
        });
        setStudentNames(names);
      } catch (error) {}
    };

    // Fetch Course Photo
    const fetchCoursePhoto = async () => {
      try {
        const response = await axios.get(
          `${URL_API}/courses/${course.id}/photo`,
          {
            responseType: "blob",
          }
        );
        const imgUrl = URL.createObjectURL(response.data);
        setCoursePhoto(imgUrl);
      } catch (error) {}
    };

    // Ejecutar todas las peticiones en paralelo
    Promise.all([
      fetchInstructorPhoto(),
      fetchReviews(),
      fetchCoursePhoto()
    ]).finally(() => {
      // Cuando todas las peticiones terminen, ocultar el indicador de carga
      setIsLoading(false);
      if (onLoadComplete) {
        onLoadComplete(); // Notificar al componente padre que la carga ha terminado
      }
    });
  }, [course]);

  const handleToggleStatus = async () => {
    try {
      const result = await Swal.fire({
        title: "¿Estás seguro?",
        icon: "warning",
        confirmButtonText: "Sí, pausar curso",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
      });

      if (result.isConfirmed) {
        const response = await axios.put(
          `${URL_API}/courses/${course.id}/unapprove`
        );
        setIsApproved(false);
        toast.success("El curso ha sido pausado exitosamente");
        onClose();
      }
    } catch (error) {
      toast.error("Error al pausar el curso");
    }
  };

  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    const newFormState = {
      ...editForm,
      [name]: value,
    };
    setEditForm(newFormState);

    // Verificar si hay cambios comparando con el estado inicial
    const hasChanges = Object.keys(newFormState).some(
      (key) => newFormState[key] !== initialFormState[key]
    );
    setIsFormChanged(hasChanges);
  };

  const handleSaveEdit = async () => {
    try {
      // Validar que no haya campos vacíos
      if (
        !editForm.title ||
        !editForm.price ||
        !editForm.dateStart ||
        !editForm.dateEnd
      ) {
        toast.error("Todos los campos son obligatorios");
        return;
      }

      if (!isFormChanged) {
        toast.info("No se han realizado cambios en el formulario");
        return;
      }

      // Validaciones de precio
      if (editForm.price <= 0) {
        toast.warning("El precio del curso no puede ser menor o igual a 0");
        return;
      }

      if (editForm.price < 99) {
        toast.warning("El precio minímo del curso es de $99.00.");
        return;
      }

      // Validaciones de fechas
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const dateStart = new Date(editForm.dateStart);
      dateStart.setHours(0, 0, 0, 0);

      const dateEnd = new Date(editForm.dateEnd);
      dateEnd.setHours(0, 0, 0, 0);

      if (dateStart < today) {
        toast.warning("La fecha de inicio debe ser mayor a la fecha actual.");
        return;
      }

      if (dateEnd < dateStart) {
        toast.warning(
          "La fecha de finalización debe ser posterior a la fecha de inicio."
        );
        return;
      }

      // Enviar los datos actualizados al servidor
      const response = await axios.put(
        `${URL_API}/courses/${course.id}/details`,
        editForm
      );

      // Actualizar el estado local del curso
      if (response.data) {
        course.title = editForm.title;
        course.price = editForm.price;
        course.dateStart = editForm.dateStart;
        course.dateEnd = editForm.dateEnd;
      }

      toast.success("Curso actualizado exitosamente");
      setShowEditForm(false);
    } catch (error) {
      toast.error("Error al actualizar el curso");
    }
  };

  const handleCloseModal = () => {
    if (showEditForm && isFormChanged) {
      if (
        window.confirm(
          "¿Estás seguro de que deseas cerrar? Hay cambios sin guardar."
        )
      ) {
        setShowEditForm(false);
        onClose();
      }
    } else {
      onClose();
    }
  };

  const toggleComments = () => {
    setShowComments(!showComments);
  };

  if (!isOpen) return null;

  // Mostrar indicador de carga si está cargando desde el padre o localmente
  const showLoading = externalLoading || isLoading;

  if (showLoading) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '5px solid #f0e6f2',
          borderTop: '5px solid #54345a',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          marginBottom: '20px',
        }}></div>
        <style>{
          `@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`
        }</style>
      </div>
    );
  }

  return (
    <div className="modalVista">
      <div
        className="modalVistacontent hide-scrollbar"
        style={{
          maxHeight: "80vh",
          overflowY: "auto",
          ...hideScrollbarStyle,
        }}
      >
        <div className="modalVistaheader">
          <div className="courseVistainfo">
            <img
              src={coursePhoto}
              alt="Imagen del curso"
              className="PortadaVistaIMg"
            />
          </div>
          <div>
            <h2>{course.title}</h2>
            <hr className="hrVista" />
            <p>
              <strong>Fecha Inicio:</strong> {course.dateStart}
            </p>
            <p>
              <strong>Fecha Fin:</strong> {course.dateEnd}
            </p>
            <p>
              {" "}
              <strong> Precio: </strong> ${course.price}
            </p>
            <p>
              {" "}
              <strong> Descripción: </strong> {course.description}
            </p>
            <p>
              {" "}
              <strong> Total de cupos: </strong> {course.cupo}
            </p>
          </div>
        </div>

        <div className="ratingVistainfo">
          <div className="instructor-info">
            <img
              src={previewImageI || "public/Perfil.png"}
              alt="Foto del instructor"
              className="PerfilVistaimage"
            />
            <div>
              <p className="nombreinstructorStilo">
                Instructor: {course.instructor.name}
              </p>
            </div>
          </div>

          {reviews.length > 0 && (
            <div className="Comentariosvista">
              <div
                onClick={toggleComments}
                style={{
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px",
                  backgroundColor: "#f5f5f5",
                  borderRadius: "5px",
                  marginBottom: "10px",
                }}
              >
                <h4 style={{ margin: 0 }}>
                  Comentarios de los estudiantes ({reviews.length})
                </h4>
                <span>{showComments ? "▼" : "▶"}</span>
              </div>

              {showComments && (
                <div
                  className="hide-scrollbar"
                  style={{
                    maxHeight: "300px",
                    overflowY: "auto",
                    padding: "10px",
                    border: "1px solid #ddd",
                    borderRadius: "5px",
                    backgroundColor: "#fff",
                    ...hideScrollbarStyle,
                  }}
                >
                  {reviews.map((review) => (
                    <div
                      key={review.id}
                      style={{
                        marginBottom: "15px",
                        paddingBottom: "10px",
                        borderBottom: "1px solid #eee",
                      }}
                    >
                      <p>
                        <strong>
                          {review.studentId
                            ? studentNames[review.studentId] || "Estudiante"
                            : "Estudiante"}
                          :
                        </strong>{" "}
                        {review.comment}
                      </p>
                      <p>
                        <strong>Calificación:</strong>{" "}
                        {renderStars(review.rating)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="CerrarInstructor">
          {!showEditForm && (
            <button
              className="btnXModalPublicado"
              onClick={handleCloseModal}
              disabled={showEditForm && isFormChanged}
              style={{
                opacity: showEditForm && isFormChanged ? 0.5 : 1,
                cursor:
                  showEditForm && isFormChanged ? "not-allowed" : "pointer",
              }}
            >
              Cerrar
            </button>
          )}

          {course.approved && !course.finished ? (
            <button
              className="btnXModalPublicado"
              onClick={handleToggleStatus}
              disabled={showEditForm}
              style={{
                backgroundColor: showEditForm ? "#cccccc" : "#ff4444",
                cursor: showEditForm ? "not-allowed" : "pointer",
                marginLeft: 20,
              }}
            >
              Pausar Curso
            </button>
          ) : course.finished ? (
            <button
              className="btnReactivarCurso"
              onClick={handleToggleStatus}
              style={{
                backgroundColor: "#4CAF50",
                color: "white",
                padding: "10px 20px",
                marginRight: "10px",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
              }}
            >
              Reactivar Curso
            </button>
          ) : !course.approved ? (
            <>
              {!showEditForm ? (
                <button
                  className="btnXModalPublicado"
                  onClick={() => setShowEditForm(true)}
                  style={{
                    backgroundColor: "#65739f",
                    color: "white",
                    padding: "10px 20px",
                    marginLeft: "10px",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Editar Curso
                </button>
              ) : (
                <div
                  className="edit-form-container"
                  style={{
                    marginTop: -30,
                    padding: "10px",
                    width: "100%",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "8px",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                  }}
                >
                  <h3
                    style={{
                      color: "black",
                      marginBottom: "20px",
                      borderBottom: "2px solid #4CAF50",
                      paddingBottom: "10px",
                    }}
                  >
                    Editar Curso
                  </h3>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "15px",
                      marginBottom: "20px",
                    }}
                  >
                    <div style={{ marginBottom: "15px" }}>
                      <label
                        style={{
                          display: "block",
                          marginBottom: "5px",
                          color: "black",
                          fontWeight: "bold",
                        }}
                      >
                        Precio:
                      </label>
                      <input
                        type="number"
                        name="price"
                        value={editForm.price}
                        onChange={handleEditFormChange}
                        style={{
                          width: "100%",
                          backgroundColor: "white",
                          padding: "4px",
                          borderRadius: "4px",
                          border: "1px solid #ddd",
                          fontSize: "14px",
                        }}
                      />
                    </div>
                    <div style={{ marginBottom: "15px" }}>
                      <label
                        style={{
                          display: "block",
                          marginBottom: "5px",
                          color: "black",
                          fontWeight: "bold",
                        }}
                      >
                        Titulo:
                      </label>
                      <input
                        type="text"
                        name="title"
                        value={editForm.title}
                        onChange={handleEditFormChange}
                        style={{
                          backgroundColor: "white",
                          width: "100%",
                          padding: "4px",
                          borderRadius: "4px",
                          color: "black",
                          border: "1px solid #ddd",
                          fontSize: "14px",
                        }}
                      ></input>
                    </div>
                    <div style={{ marginBottom: "15px" }}>
                      <label
                        style={{
                          display: "block",
                          marginBottom: "5px",
                          color: "Black",
                          fontWeight: "bold",
                        }}
                      >
                        Fecha Inicio:
                      </label>
                      <input
                        type="date"
                        name="dateStart"
                        value={editForm.dateStart}
                        onChange={handleEditFormChange}
                        style={{
                          backgroundColor: "white",
                          width: "100%",
                          padding: "4px",
                          borderRadius: "4px",
                          border: "1px solid #ddd",
                          fontSize: "14px",
                        }}
                      />
                    </div>
                    <div style={{ marginBottom: "15px" }}>
                      <label
                        style={{
                          display: "block",
                          marginBottom: "5px",
                          color: "black",
                          fontWeight: "bold",
                        }}
                      >
                        Fecha Fin:
                      </label>
                      <input
                        type="date"
                        name="dateEnd"
                        value={editForm.dateEnd}
                        onChange={handleEditFormChange}
                        style={{
                          backgroundColor: "white",
                          width: "100%",
                          padding: "4px",
                          borderRadius: "4px",
                          border: "1px solid #ddd",
                          fontSize: "14px",
                        }}
                      />
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: "10px",
                      marginTop: "20px",
                    }}
                  >
                    <button
                      onClick={() => setShowEditForm(false)}
                      style={{
                        backgroundColor: "#e74c3c",
                        width: "30%",
                        color: "white",
                        padding: "10px 20px",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "14px",
                        fontWeight: "bold",
                        transition: "background-color 0.3s",
                      }}
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleSaveEdit}
                      style={{
                        backgroundColor: "#4CAF50",
                        width: "30%",
                        color: "white",
                        padding: "10px 20px",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "14px",
                        fontWeight: "bold",
                        transition: "background-color 0.3s",
                      }}
                    >
                      Guardar Cambios
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default CourseViewInstructor;
