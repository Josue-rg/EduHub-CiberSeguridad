import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Admin.css";
import ModalRegisterParticipant from "./Modals/ModalRegisterParticipant";
import ModalAlertParticipante from "./Modals/ModalAlertPaticipante";
import ModalUserProfile from "./Modals/ModalUserProfile";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { URL_API } from '../constants';

const ParticipantManagement = () => {
  const [isModalRegisterParticipant, setIsModalRegisterParticipant] =
    useState(false);
  const [isModalAlertOpen, setIsModalAlertOpen] = useState(false);
  const [isModalProfileOpen, setIsModalProfileOpen] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [estatus, setEstatus] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [datos, setDatos] = useState([]);
  const [modalMessage, setModalMessage] = useState("");
  const [action, setAction] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;

  const URL = `${URL_API}/users/role/STUDENT`;

  useEffect(() => {
    axios
      .get(URL)
      .then((response) => {
        setDatos(response.data);
      })
      .catch((error) => {
        toast.error("Error axios student", error);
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

  const handleToggleStatus = (usuario) => {
    setSelectedParticipant(usuario);
    const newAction = usuario.status ? "baja" : "alta";
    setAction(newAction);
    setModalMessage(
      usuario.status
        ? "¿Estás seguro de dar de baja a este participante?"
        : "¿Estás seguro de dar de alta a este participante?"
    );
    setIsModalAlertOpen(true);
  };

  const confirmToggleStatus = () => {
    if (selectedParticipant) {
      const newStatus = !selectedParticipant.status;
      axios
        .put(`${URL_API}/users/${selectedParticipant.id}/status`, {
          status: newStatus,
        })
        .then(() => {
          setDatos((prevDatos) =>
            prevDatos.map((usuario) =>
              usuario.id === selectedParticipant.id
                ? { ...usuario, status: newStatus }
                : usuario
            )
          );
          setIsModalAlertOpen(false);
          setSelectedParticipant(null);
          if (newStatus.status === true) {
            toast.success("Mensaje de motivo de baja enviado correctamente");
          } else {
            toast.success("Mensaje de motivo de alta enviado correctamente");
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

  const tabla = (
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
  );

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
                  onClick={() => setIsModalRegisterParticipant(true)}
                >
                  Registrar
                </button>
              </div>
            </div>

            {tabla}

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

      <ModalRegisterParticipant
        isOpen={isModalRegisterParticipant}
        onClose={() => setIsModalRegisterParticipant(false)}
      />

      <ModalAlertParticipante
        isOpen={isModalAlertOpen}
        onClose={() => setIsModalAlertOpen(false)}
        onConfirm={confirmToggleStatus}
        message={modalMessage}
        student={selectedParticipant}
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

export default ParticipantManagement;
