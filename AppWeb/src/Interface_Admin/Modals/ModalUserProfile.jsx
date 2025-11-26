import React, { useState, useEffect } from "react";
import axios from "axios";
import "./ModalUserProfile.css";
import { URL_API } from '../../constants';

const ModalUserProfile = ({ isOpen, onClose, userId }) => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileImage, setProfileImage] = useState("/Perfil.png");

  useEffect(() => {
    if (userId) {
      axios
        .get(`${URL_API}/users/${userId}`)
        .then((response) => {
          setUserData(response.data);
          setLoading(false);

          // Verificamos si el usuario tiene foto
          if (!response.data || !response.data.img) {
            setProfileImage("/Perfil.png");
            return;
          }

          // Si el usuario tiene foto, intentamos cargarla
          fetch(`${URL_API}/users/${userId}/photo`)
            .then((response) => {
              if (response.ok) {
                return response.blob();
              } else {
                throw new Error("Foto no encontrada");
              }
            })
            .then((blob) => {
              setProfileImage(URL.createObjectURL(blob));
            })
            .catch((error) => {
              setProfileImage("/Perfil.png");
            });
        })
        .catch((error) => {
          setLoading(false);
        });
    }
  }, [userId]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Perfil de Usuario</h2>
        </div>
        <div className="modal-body">
          {loading ? (
            <p>Cargando información...</p>
          ) : userData ? (
            <div className="user-profile">
              <div className="profile-image-container">
                <img
                  src={profileImage}
                  alt="Foto de perfil"
                  className="profile-image"
                  onError={(e) => {
                    e.target.src = "/Perfil.png";
                  }}
                />
              </div>
              <div className="profile-section">
                <h3>Información Personal</h3>
                <p>
                  <strong>Nombre:</strong> {userData.name}
                </p>
                <p>
                  <strong>Email:</strong> {userData.email}
                </p>
                <p>
                  <strong>Teléfono:</strong> {userData.phone}
                </p>
                <p>
                  <strong>Estado:</strong>{" "}
                  <span
                    className={
                      userData.status ? "status-active" : "status-inactive"
                    }
                  >
                    {userData.status ? "Activo" : "Inactivo"}
                  </span>
                </p>
              </div>
            </div>
          ) : (
            <p>No se pudo cargar la información del usuario</p>
          )}
        </div>
        <div className="modal-footer">
          <button className="close-profile-button" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalUserProfile;
