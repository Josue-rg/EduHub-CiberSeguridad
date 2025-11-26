import React, { useEffect, useState } from "react";
import axios from "axios";
import ModalRegisterInstructor from "./Modals/ModalRegisterInstructor";
import ModalAlert from "./Modals/ModalAlert";
import ModalUserProfile from "./Modals/ModalUserProfile";
import "./Admin.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { URL_API } from '../constants';

const InstructorManagement = () => {
  const [isModalRegisterInstructor, setIsModalRegisterInstructor] =
    useState(false);
  const [isModalAlertOpen, setIsModalAlertOpen] = useState(false);
  const [isModalProfileOpen, setIsModalProfileOpen] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [estatus, setEstatus] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [datos, setDatos] = useState([]);
  const [modalMessage, setModalMessage] = useState("");
  const [action, setAction] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;

  const URL = `${URL_API}/users/role/INSTRUCTOR`;

  useEffect(() => {
    axios
      .get(URL)
      .then((response) => {
        setDatos(response.data);
      })
      .catch((error) => {
        toast.error("Error axios instructors", error);
      });
  }, []);

  const handleStatusChange = (event) => setEstatus(event.target.value);
  const handleSearchChange = (event) => setSearchTerm(event.target.value);

  const filteredDatos = datos.filter((usuario) => {
    const matchesStatus =
      estatus === "" ||
      (estatus === "Activo" ? usuario.status : !usuario.status);
    const matchesSearch = usuario.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredDatos.slice(indexOfFirstRow, indexOfLastRow);

  const handleToggleStatus = (instructor) => {
    setSelectedInstructor(instructor);
    const newAction = instructor.status ? "baja" : "alta";
    setAction(newAction);
    setModalMessage(
      newAction === "baja"
        ? "¿Está seguro de dar de baja a este instructor?"
        : "¿Está seguro de dar de alta a este instructor?"
    );
    setIsModalAlertOpen(true);
  };

  const confirmToggleStatus = () => {
    if (selectedInstructor) {
      const newStatus = !selectedInstructor.status;
      axios
        .put(`${URL_API}/users/${selectedInstructor.id}/status`, {
          status: newStatus,
        })
        .then(() => {
          setDatos((prevDatos) =>
            prevDatos.map((usuario) =>
              usuario.id === selectedInstructor.id
                ? { ...usuario, status: newStatus }
                : usuario
            )
          );
          setIsModalAlertOpen(false);
          setSelectedInstructor(null);
          if (newStatus === true) {
            toast.success("Mensaje de motivo de alta enviado correctamente");
          } else {
            toast.success("Mensaje de motivo de baja enviado correctamente");
          }
        });
    }
  };

  const totalPages = Math.ceil(filteredDatos.length / rowsPerPage);

  const handlePageChange = (page) => {
    if (page > 0 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleViewProfile = (userId) => {
    setSelectedUserId(userId);
    setIsModalProfileOpen(true);
  };

  return (
    <div>
      <div className="ManageInstructorCuerpo">
        <ToastContainer />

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
              </div>
              <div>
                <button
                  className="ManageBtns"
                  onClick={() => setIsModalRegisterInstructor(true)}
                >
                  Registrar
                </button>
              </div>
            </div>

            <div className="ManageTabla">
              <table>
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Perfil</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {currentRows.map((usuario) => (
                    <tr key={usuario.id}>
                      <td>{usuario.name}</td>
                      <td>
                        <button
                          className="view-profile-btn"
                          onClick={() => handleViewProfile(usuario.id)}
                        >
                          Ver Perfil
                        </button>
                      </td>
                      <td className="acccion">
                        <button
                          className="btnBA"
                          onClick={() => handleToggleStatus(usuario)}
                        >
                          {usuario.status ? "Dar de baja" : "Dar de alta"}
                        </button>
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

            <div></div>
          </main>
        </div>
      </div>

      <ModalRegisterInstructor
        isOpen={isModalRegisterInstructor}
        onClose={() => setIsModalRegisterInstructor(false)}
      />

      <ModalAlert
        isOpen={isModalAlertOpen}
        onClose={() => setIsModalAlertOpen(false)}
        onConfirm={confirmToggleStatus}
        message={modalMessage}
        instructor={selectedInstructor}
        action={action}
      />

      <ModalUserProfile
        isOpen={isModalProfileOpen}
        onClose={() => setIsModalProfileOpen(false)}
        userId={selectedUserId}
      />
    </div>
  );
};

export default InstructorManagement;
