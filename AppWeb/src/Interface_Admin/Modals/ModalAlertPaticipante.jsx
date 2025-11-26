import React, { useState } from 'react';
import emailjs from '@emailjs/browser';
import "../Modals/modals.css";

const ModalAlertParticipante = ({ isOpen, onClose, onConfirm, message, student, action }) => {
  const [reason, setReason] = useState("");

  if (!isOpen) return null;

  const handleConfirm = () => {
    const emailParams = {
      to_email: student.email,
      to_name: student.name || "student",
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
      setReason("");
    })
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
          <button className='button2-alert' onClick={onClose}>Cancelar</button>
        </div>
      </div>
    </div>
  );
};

export default ModalAlertParticipante;
