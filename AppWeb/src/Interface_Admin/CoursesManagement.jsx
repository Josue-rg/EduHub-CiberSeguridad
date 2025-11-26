import React, { useEffect, useState } from "react";
import axios from "axios";
import ModalApprovalCourse from "./Modals/ModalApprovalCourse";
import "./Admin.css";
import Swal from "sweetalert2";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { URL_API } from '../constants';

const CourseManagement = () => {
  const [isModalApprovalCourse, setIsModalApprovalCourse] = useState(false);
  const [estatus, setEstatus] = useState("");
  const [categoria, setCategoria] = useState("");
  const [datos, setDatos] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [categorias, setCategorias] = useState([]);
  const [editingCourse, setEditingCourse] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    price: "",
    dateStart: "",
    dateEnd: "",
  });
  const rowsPerPage = 5;

  const URL = `${URL_API}/courses/approved`;
  const CATEGORIAS_URL = `${URL_API}/categoryCourses`;

  useEffect(() => {
    loadCourses();
    loadCategorias();
  }, []);

  const loadCourses = () => {
    // Primero cargar las categorías
    axios
      .get(CATEGORIAS_URL)
      .then((categoriasResponse) => {
        const categoriasMap = new Map(
          categoriasResponse.data.map((cat) => [cat.id, cat])
        );

        // Luego cargar los cursos
        axios
          .get(URL)
          .then((cursosResponse) => {
            // Enriquecer los cursos con la información completa de la categoría
            const cursosEnriquecidos = cursosResponse.data.map((curso) => ({
              ...curso,
              category: categoriasMap.get(curso.categoryId),
            }));

            setDatos(cursosEnriquecidos);
          })
          .catch((error) => {
            console.error("Error al cargar cursos:", error);
            toast.error("Error al cargar los cursos");
          });
      })
      .catch((error) => {
        console.error("Error al cargar categorías:", error);
        toast.error("Error al cargar las categorías");
      });
  };

  const loadCategorias = () => {
    axios
      .get(CATEGORIAS_URL)
      .then((response) => {
        setCategorias(response.data);
      })
      .catch((error) => {
        console.error("Error al cargar categorías:", error);
      });
  };

  const handleStatusChange = (event) => setEstatus(event.target.value);
  const handleSearchChange = (event) => setSearchTerm(event.target.value);
  const handleCategoriaChange = (event) => setCategoria(event.target.value);

  const filteredCursos = datos.filter((curso) => {
    const matchesStatus =
      estatus === "" || (estatus === "Activo" ? curso.status : !curso.status);
    const matchesSearch = curso.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategoria =
      categoria === "" ||
      (curso.category && curso.category.id.toString() === categoria);
    return matchesStatus && matchesSearch && matchesCategoria;
  });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredCursos.slice(indexOfFirstRow, indexOfLastRow);

  const handleToggleStatus = (curso) => {
    const confirmMessage = curso.status
      ? "¿Estás seguro de dar de baja este curso?"
      : "¿Estás seguro de dar de alta este curso?";

    Swal.fire({
      title: confirmMessage,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Sí, confirmar",
      cancelButtonText: "Cancelar",
    }).then((result) => {
      if (result.isConfirmed) {
        const newStatus = !curso.status;
        axios
          .put(`${URL_API}/courses/${curso.id}/status`, {
            status: newStatus,
          })
          .then(() => {
            setDatos((prevDatos) =>
              prevDatos.map((c) =>
                c.id === curso.id ? { ...c, status: newStatus } : c
              )
            );
            Swal.fire({
              title: "¡Actualizado!",
              text: `${
                newStatus ? "fue activado" : "dado de baja"
              } exitosamente.`,
              icon: "success",
            });
          });
      }
    });
  };

  // Iniciar edición de un curso
  const handleEditCourse = (curso) => {
    setEditingCourse(curso.id);
    setEditForm({
      title: curso.title || "",
      price: curso.price || "",
      dateStart: curso.dateStart || "",
      dateEnd: curso.dateEnd || "",
    });
  };

  // Manejar cambios en el formulario de edición
  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    setEditForm({
      ...editForm,
      [name]: value,
    });
  };

  // Guardar cambios del curso
  const handleSaveEdit = (cursoId) => {
    // Validar que no haya campos vacíos
    if (
      !editForm.title ||
      !editForm.price ||
      !editForm.dateStart ||
      !editForm.dateEnd
    ) {
      toast.warning("Todos los campos son obligatorios");
      return;
    }

    // Validar que el precio sea igual o mayor a 99
    if (parseFloat(editForm.price) < 99) {
      toast.warning("El costo debe ser igual o mayor a 99");
      return;
    }

    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    const startDate = new Date(editForm.dateStart);
    const endDate = new Date(editForm.dateEnd);

    if (startDate < currentDate) {
      toast.warning(
        "La fecha de inicio debe ser igual o mayor a la fecha actual"
      );
      return;
    }

    if (startDate >= endDate) {
      toast.warning(
        "La fecha de finalización debe ser mayor a la fecha de inicio"
      );
      return;
    }

    // Obtener el curso actual para mantener la categoría
    const cursoActual = datos.find((curso) => curso.id === cursoId);

    // Crear el objeto de datos actualizados
    const updatedData = {
      title: editForm.title,
      price: editForm.price,
      dateStart: editForm.dateStart,
      dateEnd: editForm.dateEnd,
      categoryId: cursoActual.categoryId, // Mantener el ID de la categoría
    };

    // Enviar la petición PUT
    axios
      .put(`${URL_API}/courses/${cursoId}/details`, updatedData)
      .then((response) => {
        // Actualizar el estado local manteniendo la categoría
        setDatos((prevDatos) =>
          prevDatos.map((curso) =>
            curso.id === cursoId
              ? {
                  ...curso,
                  title: editForm.title,
                  price: editForm.price,
                  dateStart: editForm.dateStart,
                  dateEnd: editForm.dateEnd,
                  category: cursoActual.category, // Mantener la categoría completa
                }
              : curso
          )
        );

        setEditingCourse(null);
        Swal.fire({
          title: "¡Actualizado!",
          text: "El curso ha sido actualizado exitosamente.",
          icon: "success",
        });
      })
      .catch((error) => {
        Swal.fire({
          title: "Error",
          text: "No se pudo actualizar el curso. Intente nuevamente.",
          icon: "error",
        });
      });
  };

  // Cancelar edición
  const handleCancelEdit = () => {
    setEditingCourse(null);
    toast.info("Operación cancelada");
  };

  const totalPages = Math.ceil(filteredCursos.length / rowsPerPage);

  const handlePageChange = (page) => {
    if (page > 0 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div>
      <div className="ManageInstructorCuerpo">
        <div className="ManageInstructorContenido">
          <main className="ManageInstructorMain">
            <div className="Buscador">
              <div className="BuscadorIzquierda">
                <input
                  className="ManageInstructorInput"
                  type="text"
                  placeholder="Buscar por nombre"
                  value={searchTerm}
                  onChange={handleSearchChange}
                />
                <select
                  className="ManageInstructorOpcionesStatus"
                  name="opciones"
                  onChange={handleStatusChange}
                >
                  <option value="">Buscar por estatus</option>
                  <option value="Activo">Activo</option>
                  <option value="Inactivo">Inactivo</option>
                </select>
                <select
                  className="ManageInstructorOpcionesStatus"
                  name="categorias"
                  onChange={handleCategoriaChange}
                >
                  <option value="">Buscar por categoría</option>
                  {categorias.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <button
                  className="ManageBtns"
                  onClick={() => setIsModalApprovalCourse(true)}
                >
                  Cursos por aprobar
                </button>
              </div>
            </div>

            <div className="ManageTabla">
              <table className="ManageInstructorTable">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Fecha de Inicio</th>
                    <th>Fecha de Fin</th>
                    <th>Estatus</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {currentRows.map((curso) => (
                    <tr key={curso.id}>
                      <td>
                        {editingCourse === curso.id ? (
                          <input
                            type="text"
                            name="title"
                            value={editForm.title}
                            onChange={handleEditFormChange}
                            className="edit-input"
                          />
                        ) : (
                          curso.title
                        )}
                      </td>
                      <td>{curso.category.name}</td>
                      <td>
                        {editingCourse === curso.id ? (
                          <input
                            type="number"
                            name="price"
                            value={editForm.price}
                            onChange={handleEditFormChange}
                            min="0"
                            step="0.01"
                            className="edit-input"
                          />
                        ) : (
                          curso.price
                        )}
                      </td>
                      <td>
                        {editingCourse === curso.id ? (
                          <input
                            type="date"
                            name="dateStart"
                            value={editForm.dateStart}
                            onChange={handleEditFormChange}
                            className="edit-input"
                          />
                        ) : (
                          curso.dateStart
                        )}
                      </td>
                      <td>
                        {editingCourse === curso.id ? (
                          <input
                            type="date"
                            name="dateEnd"
                            value={editForm.dateEnd}
                            onChange={handleEditFormChange}
                            className="edit-input"
                          />
                        ) : (
                          curso.dateEnd
                        )}
                      </td>
                      <td style={{ color: curso.status ? "green" : "red" }}>
                        {curso.status ? "Activo" : "Inactivo"}
                      </td>
                      <td className="acccion">
                        {editingCourse === curso.id ? (
                          <>
                            <button
                              className="btnCancel"
                              onClick={handleCancelEdit}
                            >
                              Cancelar
                            </button>
                            <button
                              className="btnSave"
                              onClick={() => handleSaveEdit(curso.id)}
                            >
                              Guardar
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              className="btnBA"
                              onClick={() => handleEditCourse(curso)}
                              style={{ marginRight: "10px" }}
                            >
                              Editar
                            </button>
                            <button
                              className="btnBA"
                              onClick={() => handleToggleStatus(curso)}
                            >
                              {curso.status ? "Dar de baja" : "Dar de alta"}
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ManageBtnContent">
              <div className="Pagination">
                <button
                  style={{
                    backgroundColor: "#9364a5",
                    width: 60,
                    height: 25,
                    border: "none",
                    borderRadius: 5,
                    marginRight: 10,
                  }}
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Anterior
                </button>
                {Array.from({ length: totalPages }, (_, index) => (
                  <button
                    key={index + 1}
                    onClick={() => handlePageChange(index + 1)}
                    style={{
                      backgroundColor: "white",
                      color: "black",
                      width: 30,
                      height: 25,
                      marginLeft: 10,
                      marginRight: 10,
                    }}
                    className={currentPage === index + 1 ? "active" : ""}
                  >
                    {index + 1}
                  </button>
                ))}
                <button
                  style={{
                    backgroundColor: "#9364a5",
                    width: 60,
                    height: 25,
                    border: "none",
                    borderRadius: 5,
                    marginLeft: 10,
                    marginRight: 10,
                  }}
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Siguiente
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>

      <ModalApprovalCourse
        isOpen={isModalApprovalCourse}
        onClose={() => setIsModalApprovalCourse(false)}
        reloadCourses={loadCourses}
      />
      <ToastContainer />
    </div>
  );
};

export default CourseManagement;
