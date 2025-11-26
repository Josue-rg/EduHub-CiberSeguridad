import React from 'react';
import { Link } from 'react-router-dom';
import './ErrorPage.css';

const ErrorPage = () => {
  return (
    <div className="error-container">
      <div className="error-content">
        <h1>Error 404</h1>
        <h2>Acceso Denegado</h2>
        <p>No tienes permisos para acceder a esta página o la página no existe.</p>
        <Link to="/" className="error-button">
          Volver a Inicio
        </Link>
      </div>
    </div>
  );
};

export default ErrorPage;