import { useState, useEffect } from "react";
import axios from "axios";
import CourseViewInstructor from "./CourseViewInstructor";
import SearchFilter from "./SearchFilter";
import { URL_API } from '../constants';

const CoursesPublished = () => {
  const [datos, setDatos] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [fotosCursos, setFotosCursos] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalLoading, setIsModalLoading] = useState(false);
  const coursesPerPage = 20;

  const instructorId = localStorage.getItem("userId");

  useEffect(() => {
    if (instructorId) {
      const loadCourses = () => {
        const URL = `${URL_API}/courses/approved/${instructorId}`;
        axios
          .get(URL)
          .then((response) => {
            setDatos(response.data);
            setFilteredCourses(response.data);
          })
          .catch((error) => {
          });
      };
      loadCourses();
    }
  }, [instructorId]);

  useEffect(() => {
    const fetchCoursePhotos = async () => {
      setIsLoading(true);
      const nuevasFotos = {};
      const imagePromises = [];
      
      // Crear promesas para cargar todas las imágenes
      for (const curso of datos) {
        const loadImage = async () => {
          try {
            const response = await axios.get(
              `${URL_API}/courses/${curso.id}/photo`,
              { responseType: "blob" }
            );
            return {
              id: curso.id,
              url: window.URL.createObjectURL(response.data)
            };
          } catch (error) {
            return {
              id: curso.id,
              url: "/EduHub.jpeg"
            };
          }
        };
        imagePromises.push(loadImage());
      }
      
      // Esperar a que todas las imágenes se carguen
      const images = await Promise.all(imagePromises);
      
      // Actualizar el estado con todas las imágenes cargadas
      images.forEach(({id, url}) => {
        nuevasFotos[id] = url;
      });
      
      setFotosCursos(nuevasFotos);
      setIsLoading(false);
    };

    if (datos.length > 0) {
      fetchCoursePhotos();
    }
  }, [datos]);

  // Efecto para filtrar cursos cuando cambia el término de búsqueda o la categoría
  useEffect(() => {
    let filtered = [...datos];

    // Filtrar por nombre (insensible a mayúsculas y minúsculas)
    if (searchTerm) {
      filtered = filtered.filter((curso) =>
        curso.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtrar por categoría
    if (selectedCategory) {
      filtered = filtered.filter(
        (curso) =>
          curso.category && curso.category.id.toString() === selectedCategory
      );
    }

    setFilteredCourses(filtered);
    setCurrentPage(1); // Resetear a la primera página cuando cambian los filtros
  }, [datos, searchTerm, selectedCategory]);

  const handleSearchChange = (value) => {
    setSearchTerm(value);
  };

  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
  };

  const openModal = (curso) => {
    setSelectedCourse(curso);
    setIsModalLoading(true);
    setModalOpen(true);
  };

  const handleModalLoadComplete = () => {
    setIsModalLoading(false);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedCourse(null);
  };

  // Calcular los cursos para la página actual
  const indexOfLastCourse = currentPage * coursesPerPage;
  const indexOfFirstCourse = indexOfLastCourse - coursesPerPage;
  const currentCourses = filteredCourses.slice(
    indexOfFirstCourse,
    indexOfLastCourse
  );
  const totalPages = Math.ceil(filteredCourses.length / coursesPerPage);

  // Función para cambiar de página
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="Medio">
      <SearchFilter
        onSearchChange={handleSearchChange}
        onCategoryChange={handleCategoryChange}
      />

      {isLoading ? (
        <div className="loading-container" style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          height: '300px',
          width: '100%',
          gap: '20px'
        }}>
          <div className="spinner" style={{
            width: '50px',
            height: '50px',
            border: '5px solid #f0e6f2',
            borderTop: '5px solid #54345a',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
          }}></div>
          <p style={{ 
            color: '#54345a',
            fontSize: '18px',
            fontWeight: '500',
            margin: 0
          }}>Cargando cursos...</p>
          <style>{
            `@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`
          }</style>
        </div>
      ) : datos.length === 0 ? (
        <p>No hay cursos aprobados disponibles.</p>
      ) : currentCourses.length > 0 ? (
        <>
          <div
            className="courses-container"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "20px",
              padding: "20px",
            }}
          >
            {currentCourses.map((curso, index) => (
              <div
                key={index}
                className="cajaIMG"
                onClick={() => openModal(curso)}
                style={{
                  width: "100%",
                  margin: "0",
                }}
              >
                <div className="section">
                  <div>
                    <div style={{ 
                      width: '100%', 
                      height: '200px', 
                      backgroundColor: '#f5f5f5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden'
                    }}>
                      <img
                        className="CursoIMG"
                        src={fotosCursos[curso.id]}
                        alt={curso.title}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block'
                        }}
                        onLoad={(e) => {
                          // Asegurarse de que la imagen se muestre correctamente
                          e.target.style.opacity = 1;
                        }}
                        onError={(e) => {
                          // En caso de error al cargar la imagen
                          e.target.src = '/EduHub.jpeg';
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <p className="textoCursoCaja">{curso.title}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (number) => (
                  <button
                    key={number}
                    onClick={() => paginate(number)}
                    className={currentPage === number ? "active" : ""}
                  >
                    {number}
                  </button>
                )
              )}
            </div>
          )}
        </>
      ) : (
        <p className="no-results">
          No se encontraron cursos que coincidan con los criterios de búsqueda.
        </p>
      )}

      {modalOpen && selectedCourse && (
        <CourseViewInstructor
          isOpen={modalOpen}
          onClose={closeModal}
          course={selectedCourse}
          isLoading={isModalLoading}
          onLoadComplete={handleModalLoadComplete}
        />
      )}
    </div>
  );
};

export default CoursesPublished;
