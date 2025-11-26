import React, { useState, useEffect } from 'react';
import emailjs from '@emailjs/browser';
import "../Modals/modals.css";

const ModalAlert = ({ isOpen, onClose, onConfirm, message, instructor, action }) => {
  const [reason, setReason] = useState("");
  
  useEffect(() => {
    if (!isOpen) {
      setReason("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    const emailParams = {
      to_email: instructor.email,
      to_name: instructor.name || "Instructor",
      subject: `Notificación de ${action === 'alta' ? 'Alta' : 'Baja'}`,
      message: reason,
      action_type: action,
      date: new Date().toLocaleDateString()
    };

    emailjs.send(
      'service_messageeduhub', 
      'template_df9rl2g', 
      emailParams, 
      'JCHREq9pAdpSIUHTz'
    )
    .then((response) => {
      onConfirm();
      onClose();
    });
  };

  const handleCancel = () => {
    // Limpiar el motivo y cerrar el modal
    setReason("");
    onClose();
  };

  return (
    <div className="modal-alert">
      <div className='modal-card'>
        <div className="modal-alert-text">
          <h2>{message}</h2>
        </div>
        <textarea
          placeholder={action === 'alta' ? "Escribe el motivo de la alta..." : "Escribe el motivo de la baja..."}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="modal-textarea"
        />
        <div className='buttons'>
          <button 
            className='button1-alert' 
            onClick={handleConfirm} 
            disabled={!reason.trim()}
          >
            Aceptar
          </button>
          <button className='button2-alert' onClick={handleCancel}>Cancelar</button>
        </div>
      </div>
    </div>
  );
};

export default ModalAlert;