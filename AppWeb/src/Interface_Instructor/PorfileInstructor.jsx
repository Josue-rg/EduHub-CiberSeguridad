import { useState, useEffect, useRef } from "react";
import "./Instructor.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { URL_API } from '../constants';

const ProfileInstructor = () => {
  const [instructor, setInstructor] = useState({
    id: null,
    name: "",
    email: "",
    birthdate: "",
    phone: "",
    status: true,
    img: null,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [originalInstructor, setOriginalInstructor] = useState({});
  const [previewImage, setPreviewImage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);
  const [originalPreview, setOriginalPreview] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      parsedUser.birthdate = parsedUser.birthdate.split("T")[0];
      setInstructor(parsedUser);
      setOriginalInstructor(parsedUser);

      if (parsedUser.id) {
        loadUserPhoto(parsedUser.id);
      }
    }
  }, []);

  const loadUserPhoto = async (userId) => {
    // Primero verificar si el usuario tiene una foto
    try {
      const userResponse = await fetch(`${URL_API}/users/${userId}`);
      const userData = await userResponse.json();

      if (!userData || !userData.img) {
        setPreviewImage("/Perfil.png");
        return;
      }

      // Si el usuario tiene foto, intentar cargarla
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
    setInstructor(originalInstructor);
    setSelectedFile(null);
    setPreviewImage(
      originalPreview || originalInstructor.img || "public/Perfil.png"
    );
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setInstructor((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validar formato de archivo
      const validFormats = ["image/jpeg", "image/png"];
      if (!validFormats.includes(file.type)) {
        toast.error("El archivo debe ser en formato JPG o PNG");
        return;
      }

      // Validar tamaño (5MB = 5 * 1024 * 1024 bytes)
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
    if (!file || !instructor.id) return null;

    const formData = new FormData();
    formData.append("img", file);

    try {
      const response = await fetch(
        `${URL_API}/users/${instructor.id}/upload-photo`,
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
    if (
      !instructor.name ||
      !instructor.birthdate ||
      !instructor.phone ||
      !instructor.email
    ) {
      toast.info("Por favor completa todos los campos");
      return;
    }

    const birthdateObj = new Date(instructor.birthdate);
    const age = new Date().getFullYear() - birthdateObj.getFullYear();
    const month = new Date().getMonth() - birthdateObj.getMonth();
    const day = new Date().getDate() - birthdateObj.getDate();

    // Validación para verificar que sea mayor de edad
    if (age < 18 || (age === 18 && (month < 0 || (month === 0 && day < 0)))) {
      toast.warning("Debes tener al menos 18 años para registrarte.");
      return;
    }

    // Validación para numero telefonico valido
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(instructor.phone)) {
      toast.warning("Teléfono inválido. Debe contener 10 digitos del 0 al 9.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(instructor.email)) {
      toast.warning("El formato de email es invalido");
      return;
    }

    // Verificar si hubo cambios en los datos o en la imagen
    const hasDataChanges =
      instructor.name !== originalInstructor.name ||
      instructor.email !== originalInstructor.email ||
      instructor.birthdate !== originalInstructor.birthdate ||
      instructor.phone !== originalInstructor.phone;

    const hasImageChange = selectedFile !== null;

    // Si no hay cambios en los datos ni en la imagen, mostrar mensaje y salir
    if (!hasDataChanges && !hasImageChange) {
      toast.info("Sin cambios realizados");
      setIsEditing(false);
      return;
    }

    try {
      const usersResponse = await axios.get(`${URL_API}/users/all`);
      const existingUsers = usersResponse.data;

      if (instructor.email !== originalInstructor.email) {
        const emailExists = existingUsers.some(
          (user) => user.email === instructor.email && user.id !== instructor.id
        );
        if (emailExists) {
          toast.info(`${instructor.email} actualmente ya está en uso`);
          return;
        }
      }

      if (instructor.phone !== originalInstructor.phone) {
        const phoneExists = existingUsers.some(
          (user) => user.phone === instructor.phone && user.id !== instructor.id
        );
        if (phoneExists) {
          toast.error(`${instructor.phone} actualmente ya está en uso.`);
          return;
        }
      }

      setIsEditing(false);

      let updatedImgData = instructor.img;
      if (selectedFile) {
        const uploadResponse = await uploadImage(selectedFile);
        updatedImgData = uploadResponse.img;
      }

      const updatedInstructor = {
        id: instructor.id,
        name: instructor.name,
        email: instructor.email,
        birthdate: instructor.birthdate,
        phone: instructor.phone,
        status: instructor.status,
        img: updatedImgData,
      };

      const userResponse = await fetch(`${URL_API}/users`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedInstructor),
      });

      if (!userResponse.ok) {
        const errorData = await userResponse.json();
        throw new Error(errorData.message || "Error al actualizar instructor");
      }

      const userData = await userResponse.json();
      localStorage.setItem("user", JSON.stringify(userData));
      setInstructor(userData);
      setOriginalInstructor(userData);
      setSelectedFile(null);
      toast.success("Cambios realizados exitosamente");
    } catch (error) {
      toast.error("Error en handleSave:", error);
      alert(`Error: ${error.message}`);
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
          <form className="profileInstructorForm">
            <label className="ubiInfo">Información personal</label>
            <hr />
            <div className="PerfilLabelInput">
              <label>Nombre completo</label>
              <input
                className="PerfilInput"
                type="text"
                name="name"
                value={instructor.name}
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
                value={instructor.email}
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
                value={instructor.birthdate}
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
                value={instructor.phone}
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

export default ProfileInstructor;
