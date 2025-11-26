import { useState, useEffect, useRef } from "react";
import "./Admin.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { URL_API } from '../constants';

const PerfilAdmin = () => {
  const [admin, setAdmin] = useState({
    id: null,
    name: "",
    email: "",
    birthdate: "",
    phone: "",
    status: true,
    img: null,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [originalData, setOriginalData] = useState({});
  const [previewImage, setPreviewImage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);
  const [originalPreview, setOriginalPreview] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      parsedUser.birthdate = parsedUser.birthdate.split("T")[0];
      setAdmin(parsedUser);
      setOriginalData(parsedUser);

      if (parsedUser.id) {
        loadUserPhoto(parsedUser.id);
      }
    }
  }, []);

  const loadUserPhoto = async (userId) => {
    try {
      const userResponse = await fetch(`${URL_API}/users/${userId}`);
      const userData = await userResponse.json();

      if (!userData || !userData.img) {
        setPreviewImage("/Perfil.png");
        return;
      }
      const photoResponse = await fetch(
        `${URL_API}/users/${userId}/photo`
      );

      if (photoResponse.ok) {
        const blob = await photoResponse.blob();
        setPreviewImage(URL.createObjectURL(blob));
      } else {
        setPreviewImage("/Perfil.png");
      }
    } catch (error) {
      setPreviewImage("/Perfil.png");
    }
  };

  const handleEdit = () => {
    setOriginalPreview(previewImage);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setAdmin(originalData);
    setSelectedFile(null);
    setPreviewImage(originalPreview || originalData.img || "public/Perfil.png");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAdmin((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validFormats = ["image/jpeg", "image/png"];
      if (!validFormats.includes(file.type)) {
        toast.error("El archivo debe ser en formato JPG o PNG");
        return;
      }

      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        toast.error("La imagen no debe exceder 5MB");
        return;
      }

      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (file) => {
    if (!file || !admin.id) return null;

    const formData = new FormData();
    formData.append("img", file);

    try {
      const response = await fetch(
        `${URL_API}/users/${admin.id}/upload-photo`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        toast.error("Detalles del error:", errorData);
        throw new Error(errorData.message || "Error al subir la imagen");
      }

      return await response.json();
    } catch (error) {
      toast.error("Error en uploadImage:", error);
      throw error;
    }
  };

  const handleSave = async () => {
    if (!admin.name || !admin.birthdate || !admin.phone || !admin.email) {
      toast.info("Por favor completa todos los campos");
      return;
    }

    const birthdateObj = new Date(admin.birthdate);
    const age = new Date().getFullYear() - birthdateObj.getFullYear();
    const month = new Date().getMonth() - birthdateObj.getMonth();
    const day = new Date().getDate() - birthdateObj.getDate();

    if (age < 18 || (age === 18 && (month < 0 || (month === 0 && day < 0)))) {
      toast.warning("Debes tener al menos 18 años para registrarte.");
      return;
    }
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(admin.phone)) {
      toast.warning("El teléfono debe tener exactamente 10 dígitos.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(admin.email)) {
      toast.warning("El formato de email es invalido");
      return;
    }

    const hasDataChanges =
      admin.name !== originalData.name ||
      admin.email !== originalData.email ||
      admin.birthdate !== originalData.birthdate ||
      admin.phone !== originalData.phone;

    const hasImageChange = selectedFile !== null;

    if (!hasDataChanges && !hasImageChange) {
      toast.info("Sin cambios realizados");
      setIsEditing(false);
      return;
    }

    try {
      const usersResponse = await axios.get(`${URL_API}/users/all`);
      const existingUsers = usersResponse.data;

      if (admin.email !== originalData.email) {
        const emailExists = existingUsers.some(
          (user) => user.email === admin.email && user.id !== admin.id
        );
        if (emailExists) {
          toast.info(`${admin.email} actualmente ya está en uso`);
          return;
        }
      }

      if (admin.phone !== originalData.phone) {
        const phoneExists = existingUsers.some(
          (user) => user.phone === admin.phone && user.id !== admin.id
        );
        if (phoneExists) {
          toast.error(`${admin.phone} actualmente ya está en uso.`);
          return;
        }
      }

      setIsEditing(false);

      let updatedImgData = admin.img;
      if (selectedFile) {
        const uploadResponse = await uploadImage(selectedFile);
        updatedImgData = uploadResponse.img;
      }

      const updatedAdmin = {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        birthdate: admin.birthdate,
        phone: admin.phone,
        status: admin.status,
        img: updatedImgData,
      };

      const userResponse = await fetch(`${URL_API}/users`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedAdmin),
      });

      if (!userResponse.ok) {
        const errorData = await userResponse.json();
        throw new Error(errorData.message || "Error al actualizar usuario");
      }

      const userData = await userResponse.json();
      localStorage.setItem("user", JSON.stringify(userData));
      setAdmin(userData);
      setOriginalData(userData);
      setSelectedFile(null);
      toast.success("Cambios realizados exitosamente");
    } catch (error) {
      toast.error(`Error al actualizar: ${error.message}`);
      setIsEditing(true);
    }
  };

  return (
    <div className="PerfilCuerpo">
      <ToastContainer />
      <main className="PerfilMain">
        <div className="imgfoto">
          <img
            src={previewImage || "public/Perfil.png"}
            className="profileimage"
            alt="Perfil"
          />
          {isEditing && (
            <>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
                style={{ display: "none" }}
              />
              <button
                className="Cambiarfotobutton"
                onClick={() => fileInputRef.current.click()}
              >
                Cambiar foto
              </button>
            </>
          )}
        </div>

        <div className="FormularioBotones">
          <form className="profileAdminform">
            <label className="ubiInfo">Información personal</label>
            <hr />
            <div className="PerfilLabelInput">
              <label>Nombre completo</label>
              <input
                className="PerfilInput"
                type="text"
                name="name"
                value={admin.name}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>
            <div className="PerfilLabelInput">
              <label>Correo electrónico</label>
              <input
                className="PerfilInput"
                type="email"
                name="email"
                value={admin.email}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>
            <div className="PerfilLabelInput">
              <label>Fecha de nacimiento</label>
              <input
                className="PerfilInput"
                type="date"
                name="birthdate"
                value={admin.birthdate}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>
            <div className="PerfilLabelInput">
              <label>Número de teléfono</label>
              <input
                className="PerfilInput"
                type="tel"
                name="phone"
                value={admin.phone}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>
          </form>

          <div className="Perfilbutton">
            {isEditing ? (
              <>
                <button onClick={handleCancel} className="Perfilsavebutton">
                  Cancelar
                </button>
                <button onClick={handleSave} className="Perfilsavebutton">
                  Guardar cambios
                </button>
              </>
            ) : (
              <button onClick={handleEdit} className="Perfileditbutton">
                Editar
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default PerfilAdmin;
