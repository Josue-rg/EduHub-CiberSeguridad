import React from 'react';
import { useNavigate } from 'react-router-dom';

const LogoutButton = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    
    navigate('/', { replace: true });
  };

  return (
    <button 
      onClick={handleLogout} 
      className="Btn"
      >
      Cerrar Sesión
    </button>
  );
};

export default LogoutButton;