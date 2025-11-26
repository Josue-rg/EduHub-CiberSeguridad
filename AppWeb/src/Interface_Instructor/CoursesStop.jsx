import { useState, useEffect } from "react";
import axios from "axios";
import CourseViewInstructor from "./CourseViewInstructor";
import SearchFilter from "./SearchFilter";
import { URL_API } from '../constants';

const CoursesStop = () => {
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
        setIsLoading(true);
        const URL = `${URL_API}/courses/finished/${instructorId}`;
        axios
          .get(URL)
          .then((response) => {
            setDatos(response.data);
            setFilteredCourses(response.data);
            // Si no hay cursos, desactivar el loading inmediatamente
            if (response.data.length === 0) {
              setIsLoading(false);
            }
          })
          .catch((error) => {
            console.error("Error loading courses:", error);
            setIsLoading(false);
          });
      };
      loadCourses();
    }
  }, [instructorId]);

  useEffect(() => {
    const fetchCoursePhotos = async () => {
      // Si no hay cursos, no intentar cargar fotos
      if (datos.length === 0) {
        return;
      }
      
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
      
      try {
        // Esperar a que todas las imágenes se carguen
        const images = await Promise.all(imagePromises);
        
        // Actualizar el estado con todas las imágenes cargadas
        images.forEach(({id, url}) => {
          nuevasFotos[id] = url;
        });
        
        setFotosCursos(nuevasFotos);
      } catch (error) {
        console.error("Error loading images:", error);
      } finally {
        setIsLoading(false);
      }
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

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '300px',
        width: '100%',
        gap: '20px'
      }}>
        <div style={{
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
        }}>Cargando cursos finalizados...</p>
      </div>
    );
  }

  if (datos.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">No hay cursos finalizados por el momento.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Cursos Finalizados</h1>
      
      <SearchFilter
        onSearchChange={handleSearchChange}
        onCategoryChange={handleCategoryChange}
      />

      {filteredCourses.length === 0 ? (
        <p className="no-results text-center py-12 text-gray-600">
          No se encontraron cursos que coincidan con los criterios de búsqueda.
        </p>
      ) : (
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
                className="cajaIMG cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => openModal(curso)}
                style={{
                  width: "100%",
                  margin: "0",
                }}
              >
                <div className="section">
                  <div>
                    <img
                      className="CursoIMG w-full h-48 object-cover"
                      src={fotosCursos[curso.id] || "/EduHub.jpeg"}
                      alt={curso.title}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "/EduHub.jpeg";
                      }}
                    />
                  </div>
                  <div className="p-4">
                    <p className="textoCursoCaja font-medium">{curso.title}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination flex justify-center gap-2 mt-8">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (number) => (
                  <button
                    key={number}
                    onClick={() => paginate(number)}
                    className={`px-4 py-2 rounded ${
                      currentPage === number 
                        ? 'bg-purple-600 text-white' 
                        : 'bg-gray-200 hover:bg-gray-300'
                    }`}
                  >
                    {number}
                  </button>
                )
              )}
            </div>
          )}
        </>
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

export default CoursesStop;
