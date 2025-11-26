import React, { useState, useEffect } from "react";
import { Bar } from "react-chartjs-2";
import "chart.js/auto";
import axios from "axios";
import { URL_API } from '../constants';

const MyParticipantes = () => {
  const [cursos, setCursos] = useState([]);
  const [cursoSeleccionado, setCursoSeleccionado] = useState(null);
  const [secciones, setSecciones] = useState([]);
  const [progresoEstudiantes, setProgresoEstudiantes] = useState([]);
  const [paginaActual, setPaginaActual] = useState(1);
  const [reviews, setReviews] = useState([]);
  const estudiantesPorPagina = 5;
  const [datosGrafica, setDatosGrafica] = useState({
    labels: [],
    datasets: [
      {
        label: "Estudiantes por sección",
        data: [],
        backgroundColor: "rgba(54, 162, 235, 0.6)",
      },
    ],
  });

  const [datosGraficaCalificaciones, setDatosGraficaCalificaciones] = useState({
    labels: [
      "1 estrella",
      "2 estrellas",
      "3 estrellas",
      "4 estrellas",
      "5 estrellas",
    ],
    datasets: [
      {
        label: "Cantidad de calificaciones",
        data: [0, 0, 0, 0, 0],
        backgroundColor: "rgba(54, 162, 235, 0.6)",
      },
    ],
  });

  const instructorId = localStorage.getItem("userId");

  useEffect(() => {
    const cargarCursos = async () => {
      try {
        const response = await axios.get(
          `${URL_API}/courses/approved/${instructorId}`
        );
        setCursos(response.data);
        setCursoSeleccionado(null);
      } catch (error) {
        console.error("Error al cargar cursos:", error);
      }
    };

    if (instructorId) {
      cargarCursos();
    }
  }, [instructorId]);

  useEffect(() => {
    const cargarDatosCurso = async () => {
      if (!cursoSeleccionado) return;

      try {
        // Obtener secciones del curso
        const seccionesResponse = await axios.get(
          `${URL_API}/courseContents/course/${cursoSeleccionado}`
        );
        setSecciones(seccionesResponse.data);

        // Obtener progreso de estudiantes
        const progresoResponse = await axios.get(
          `${URL_API}/api/progress`
        );
        const progresoFiltrado = progresoResponse.data.filter(
          (progreso) => progreso.course.id === cursoSeleccionado
        );
        setProgresoEstudiantes(progresoFiltrado);

        // Obtener reseñas del curso
        const reviewsResponse = await axios.get(
          `${URL_API}/course-reviews/course/${cursoSeleccionado}`
        );
        setReviews(reviewsResponse.data);

        // Preparar datos para la gráfica de progreso
        const totalSecciones = seccionesResponse.data.length;
        const estudiantesPorSeccion = new Array(totalSecciones).fill(0);

        progresoFiltrado.forEach((progreso) => {
          const seccionActual = progreso.currentSection - 1;
          if (seccionActual >= 0 && seccionActual < totalSecciones) {
            estudiantesPorSeccion[seccionActual]++;
          }
        });

        setDatosGrafica({
          labels: Array.from(
            { length: totalSecciones },
            (_, i) => `Sección ${i + 1}`
          ),
          datasets: [
            {
              label: "Estudiantes por sección",
              data: estudiantesPorSeccion,
              backgroundColor: "rgba(54, 162, 235, 0.6)",
            },
          ],
        });

        // Preparar datos para la gráfica de calificaciones
        const distribucionCalificaciones = [0, 0, 0, 0, 0];
        reviewsResponse.data.forEach((review) => {
          distribucionCalificaciones[review.rating - 1]++;
        });

        setDatosGraficaCalificaciones({
          labels: [
            "1 estrella",
            "2 estrellas",
            "3 estrellas",
            "4 estrellas",
            "5 estrellas",
          ],
          datasets: [
            {
              label: "Cantidad de calificaciones",
              data: distribucionCalificaciones,
              backgroundColor: "rgba(54, 162, 235, 0.6)",
            },
          ],
        });
      } catch (error) {
        console.error("Error al cargar datos del curso:", error);
      }
    };

    cargarDatosCurso();
  }, [cursoSeleccionado]);

  // Calcular índices para la paginación
  const indiceUltimoEstudiante = paginaActual * estudiantesPorPagina;
  const indicePrimerEstudiante = indiceUltimoEstudiante - estudiantesPorPagina;
  const estudiantesActuales = progresoEstudiantes.slice(
    indicePrimerEstudiante,
    indiceUltimoEstudiante
  );
  const totalPaginas = Math.ceil(
    progresoEstudiantes.length / estudiantesPorPagina
  );

  const cambiarPagina = (numeroPagina) => {
    setPaginaActual(numeroPagina);
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Número de estudiantes",
        },
      },
      x: {
        title: {
          display: true,
          text: "Secciones del curso",
        },
      },
    },
  };

  const optionsCalificaciones = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Número de calificaciones",
          font: {
            size: 14,
            weight: "bold",
          },
        },
        grid: {
          color: "rgba(0, 0, 0, 0.1)",
          drawBorder: true,
        },
        ticks: {
          font: {
            size: 12,
          },
        },
      },
      x: {
        title: {
          display: true,
          text: "Calificaciones",
          font: {
            size: 14,
            weight: "bold",
          },
        },
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 12,
          },
        },
      },
    },
  };

  return (
    <div>
      <div className="Superior">
        <h4 className="textoCrearCurs">Progreso de estudiantes por sección</h4>
        <select
          className="select-curso"
          value={cursoSeleccionado || ""}
          onChange={(e) => setCursoSeleccionado(Number(e.target.value))}
        >
          <option value="">Selecciona un curso</option>
          {cursos.map((curso) => (
            <option key={curso.id} value={curso.id}>
              {curso.title}
            </option>
          ))}
        </select>
      </div>

      <div className="Medio">
        {cursoSeleccionado ? (
          <>
            <div
              className="estudiantes-container"
              style={{ marginBottom: "30px" }}
            >
              <h4 style={{ marginTop: "20px", marginBottom: "20px" }}>
                Estudiantes inscritos en el curso
              </h4>
              <div
                className="lista-estudiantes"
                style={{
                  backgroundColor: "#f8f9fa",
                  width: "1000px",
                  borderRadius: "8px",
                  padding: "15px",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                }}
              >
                {estudiantesActuales.map((progreso) => (
                  <div
                    key={progreso.id}
                    style={{
                      padding: "10px",
                      borderBottom: "1px solid #eee",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span style={{ color: "black" }}>
                      {progreso.student.name}
                    </span>
                    <span style={{ color: "#666" }}>
                      Sección actual: {progreso.currentSection}
                    </span>
                  </div>
                ))}

                {/* Controles de paginación */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: "15px",
                    paddingTop: "10px",
                    borderTop: "1px solid #eee",
                  }}
                >
                  <button
                    onClick={() => cambiarPagina(paginaActual - 1)}
                    disabled={paginaActual === 1}
                    style={{
                      padding: "5px 15px",
                      backgroundColor: paginaActual === 1 ? "#ccc" : "#9364a5",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: paginaActual === 1 ? "not-allowed" : "pointer",
                    }}
                  >
                    Anterior
                  </button>
                  <span>
                    Página {paginaActual} de {totalPaginas}
                  </span>
                  <button
                    onClick={() => cambiarPagina(paginaActual + 1)}
                    disabled={paginaActual === totalPaginas}
                    style={{
                      padding: "5px 15px",
                      backgroundColor:
                        paginaActual === totalPaginas ? "#ccc" : "#9364a5",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor:
                        paginaActual === totalPaginas
                          ? "not-allowed"
                          : "pointer",
                    }}
                  >
                    Siguiente
                  </button>
                </div>
              </div>
              <p
                style={{
                  textAlign: "right",
                  marginTop: "10px",
                  color: "#666",
                }}
              >
                Total de estudiantes: {progresoEstudiantes.length}
              </p>
            </div>

            <div
              style={{
                marginTop: 0,
                height: "200px",
                width: "100%",
              }}
            >
              <Bar data={datosGrafica} options={options} />
            </div>

            <div
              style={{
                marginTop: 0,
                height: "200px",
                width: "100%",
              }}
            >
              <Bar
                data={datosGraficaCalificaciones}
                options={optionsCalificaciones}
              />
            </div>
          </>
        ) : (
          <p>Selecciona un curso para ver el progreso de los estudiantes</p>
        )}
      </div>
    </div>
  );
};

export default MyParticipantes;
