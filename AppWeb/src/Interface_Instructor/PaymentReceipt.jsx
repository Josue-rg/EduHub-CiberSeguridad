import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { URL_API } from '../constants';
import "./Instructor.css";

const PaymentReceipt = () => {
  const { receiptId } = useParams();
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchReceiptDetails();
  }, [receiptId]);

  const fetchReceiptDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_URL}/api/payment-receipts/${receiptId}`
      );
      setReceipt(response.data);
      setError(null);
    } catch (err) {
      setError(
        "No se pudo cargar el comprobante. Por favor, inténtalo de nuevo."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReceipt = async () => {
    try {
      window.open(
        `${API_URL}/api/payment-receipts/download/${receiptId}`,
        "_blank"
      );
    } catch (err) {
      alert(
        "No se pudo descargar el comprobante. Por favor, inténtalo de nuevo."
      );
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("es-MX", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando comprobante...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-icon">⚠️</div>
        <p>{error}</p>
        <button className="retry-button" onClick={fetchReceiptDetails}>
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="receipt-container">
      <div className="receipt-card">
        <div className="receipt-header">
          <h1>Comprobante de Pago</h1>
          <p className="receipt-id">ID: {receiptId}</p>
        </div>

        <div className="receipt-divider"></div>

        <div className="receipt-section">
          <h2>Detalles del Curso</h2>
          <p className="course-title">
            {receipt?.course?.title || "Curso no disponible"}
          </p>
        </div>

        <div className="receipt-section">
          <h2>Detalles del Pago</h2>
          <div className="detail-row">
            <span className="detail-label">Monto:</span>
            <span className="detail-value">${receipt?.amount || 0} MXN</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">ID de Transacción:</span>
            <span className="detail-value">
              {receipt?.transactionId || "No disponible"}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Fecha:</span>
            <span className="detail-value">
              {receipt?.paymentDate
                ? formatDate(receipt.paymentDate)
                : "No disponible"}
            </span>
          </div>
        </div>

        <div className="receipt-divider"></div>

        <div className="receipt-footer">
          <p>
            Gracias por tu compra. Este comprobante es un documento oficial de
            tu transacción.
          </p>
        </div>

        <div className="receipt-actions">
          <button className="download-button" onClick={handleDownloadReceipt}>
            <i className="fas fa-download"></i> Descargar Comprobante
          </button>
          <button className="back-button" onClick={() => navigate(-1)}>
            <i className="fas fa-arrow-left"></i> Volver
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentReceipt;
