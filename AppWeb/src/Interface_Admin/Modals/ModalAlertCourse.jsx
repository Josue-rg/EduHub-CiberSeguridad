import React, { useState, useEffect } from 'react';
import axios from 'axios';
import emailjs from '@emailjs/browser';
import Swal from 'sweetalert2';
import "../Modals/modals.css";
import { URL_API } from '../../constants';

const ModalAlertCourse = ({ isOpen, onClose, onConfirm, message, course, instructor, action }) => {
  const [reason, setReason] = useState("");
  
  useEffect(() => {
    if (!isOpen) {
      setReason("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    try {
      // Enviamos el email primero
      await sendEmail();
      
      // Si es rechazo, eliminamos el curso
      if (action === 'rechazado') {
        await axios.delete(`${URL_API}/courses/${course.id}`);
      }
      
      // Mostramos mensaje de éxito
      Swal.fire({
        position: "center",
        icon: "success",
        title: action === 'aprobado' ? "Curso aprobado con éxito" : "Curso rechazado con éxito",
        showConfirmButton: false,
        timer: 2000,
      });
      
      // Llamamos al callback de confirmación
      onConfirm();
      onClose();
    } catch (error) {
      console.error("Error:", error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Hubo un problema al procesar la solicitud. Por favor, intenta nuevamente.'
      });
    }
  };
  
  const sendEmail = async () => {
    // Parámetros alineados exactamente con los nombres en la plantilla
    const emailParams = {
        nombre_instructor: instructor?.name || "Instructor",
        nombre_curso: course?.title || "Curso",
        estado: action === 'aprobado' ? "aprobado" : "rechazado",
        motivo: reason || (action === 'aprobado' ? "¡Felicidades por crear un curso de calidad!" : "Por favor revisa los puntos indicados.")
      };

      console.log("Parámetros enviados a EmailJS:", emailParams);

    // Verificación adicional de parámetros
    for (const key in emailParams) {
      if (emailParams[key] === undefined) {
        console.error(`Variable ${key} es undefined`);
        emailParams[key] = ""; // Asignar valor vacío como fallback
      }
    }

    console.log("Parámetros finales para el email:", emailParams);

    // Enviamos el email
    return emailjs.send(
      'service_0915waf', 
      'template_wbsbiqv',
      emailParams, 
      '68soPklj9Ekxpi6nk'
    );
  };

  const handleCancel = () => {
    setReason("");
    onClose();
  };

  return (
    <div className="modal-alert" style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1000
    }}>
      <div className='modal-card' style={{
        width: "500px",
        backgroundColor: "white",
        borderRadius: "8px",
        padding: "20px",
        boxShadow: "0 4px 10px rgba(0, 0, 0, 0.2)"
      }}>
        <div className="close-button" onClick={handleCancel} style={{ 
          position: "absolute", 
          top: "10px", 
          right: "15px", 
          fontSize: "20px", 
          cursor: "pointer" 
        }}>
          ✕
        </div>
        
        <div className="modal-alert-text">
          <h2>{message}</h2>
          <p>Curso: <strong>{course.title}</strong></p>
          <p>Instructor: <strong>{instructor.name}</strong></p>
        </div>
        
        <textarea
          placeholder={action === 'aprobado' 
            ? "Escribe un mensaje para el instructor sobre la aprobación del curso (opcional)..." 
            : "Escribe el motivo del rechazo del curso..."}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="modal-textarea"
          style={{
            width: "100%",
            minHeight: "150px",
            padding: "10px",
            marginTop: "10px",
            marginBottom: "15px",
            borderRadius: "4px",
            border: "1px solid #ddd",
            resize: "vertical"
          }}
        />
        
        <div className='buttons' style={{
          display: "flex",
          justifyContent: "space-between"
        }}>
          
          
          <button 
            className='button2-alert'
            onClick={handleCancel}
            style={{
              padding: "10px 20px",
              backgroundColor: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Cancelar
          </button>

          <button 
            className='button1-alert'
            onClick={handleConfirm}
            disabled={action === 'rechazado' && !reason.trim()}
            style={{
              padding: "10px 20px",
              backgroundColor: action === 'aprobado' ? "#28a745" : "#dc3545",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: (action === 'rechazado' && !reason.trim()) ? "not-allowed" : "pointer",
              opacity: (action === 'rechazado' && !reason.trim()) ? 0.6 : 1
            }}
          >
            {action === 'aprobado' ? 'Aprobar Curso' : 'Rechazar Curso'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalAlertCourse;