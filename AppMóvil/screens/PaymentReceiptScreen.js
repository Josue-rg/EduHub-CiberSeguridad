import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Share,
  Alert,
} from "react-native";
import { API_URL } from "../services/apiService";
import axios from "axios";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Ionicons } from "@expo/vector-icons";
import ViewShot from "react-native-view-shot";

export default function PaymentReceiptScreen({ route, navigation }) {
  const { receiptId, courseTitle, amount, transactionId } = route.params;
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const viewShotRef = useRef(null);

  useEffect(() => {
    fetchReceiptDetails();
  }, []);

  useEffect(() => {
    if (receipt && viewShotRef.current) {
      captureAndSaveReceipt();
    }
  }, [receipt]);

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

  const captureAndSaveReceipt = async () => {
    try {
      const uri = await viewShotRef.current.capture();
      const receiptImage = {
        uri: uri,
        type: "image/png",
        name: `receipt_${receiptId}_${Date.now()}.png`,
      };

      const formData = new FormData();
      formData.append("image", receiptImage);

      await axios.post(
        `${API_URL}/api/payment-receipts/${receiptId}/image`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
    } catch (err) {
      // Error silencioso al guardar la imagen
    }
  };

  const handleShareReceipt = async () => {
    try {
      const fileUri = `${FileSystem.documentDirectory}comprobante_${receiptId}.pdf`;
      const downloadResult = await FileSystem.downloadAsync(
        `${API_URL}/api/payment-receipts/download/${receiptId}`,
        fileUri
      );

      if (downloadResult.status === 200) {
        await Sharing.shareAsync(fileUri, {
          mimeType: "application/pdf",
          dialogTitle: "Compartir comprobante de pago",
        });
      } else {
        shareReceiptAsImage();
      }
    } catch (err) {
      if (err.message && !err.message.includes("cancelled")) {
        shareReceiptAsImage();
      }
    }
  };

  const shareReceiptAsImage = async () => {
    try {
      if (viewShotRef.current) {
        const uri = await viewShotRef.current.capture();
        await Sharing.shareAsync(uri, {
          mimeType: "image/png",
          dialogTitle: "Compartir comprobante de pago",
        });
      } else {
        shareReceiptAsText();
      }
    } catch (err) {
      if (err.message && !err.message.includes("cancelled")) {
        shareReceiptAsText();
      }
    }
  };

  const shareReceiptAsText = async () => {
    try {
      const receiptText = `
COMPROBANTE DE PAGO
ID: ${receiptId}
Curso: ${courseTitle}
Monto: $${amount} MXN
ID de Transacción: ${transactionId}
Fecha: ${receipt ? formatDate(receipt.paymentDate) : "No disponible"}
      `;

      await Share.share({
        message: receiptText,
        title: "Comprobante de Pago",
      });
    } catch (err) {
      // Error silencioso al compartir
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

  const handleGoToHome = () => {
    navigation.popToTop();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#AA39AD" />
        <Text style={styles.loadingText}>Cargando comprobante...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={60} color="#FF6B6B" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={fetchReceiptDetails}
        >
          <Text style={styles.retryButtonText}>Reintentar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.homeButton} onPress={handleGoToHome}>
          <Text style={styles.homeButtonText}>Ir a Inicio</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <ViewShot ref={viewShotRef} options={{ format: "png", quality: 0.9 }}>
        <View style={styles.receiptContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>Comprobante de Pago</Text>
            <Text style={styles.receiptId}>ID: {receiptId}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Detalles del Curso</Text>
            <Text style={styles.courseTitle}>{courseTitle}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Detalles del Pago</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Monto:</Text>
              <Text style={styles.detailValue}>${amount} MXN</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>ID de Transacción:</Text>
              <Text style={styles.detailValue}>{transactionId}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Fecha:</Text>
              <Text style={styles.detailValue}>
                {receipt ? formatDate(receipt.paymentDate) : "No disponible"}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Gracias por tu compra. Este comprobante es un documento oficial de
              tu transacción.
            </Text>
          </View>
        </View>
      </ViewShot>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.shareButton}
          onPress={handleShareReceipt}
        >
          <Text style={styles.shareButtonText}>Compartir Comprobante</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.homeButton} onPress={handleGoToHome}>
          <Text style={styles.homeButtonText}>Ir a Inicio</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  errorText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#AA39AD",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginBottom: 10,
  },
  retryButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  receiptContainer: {
    backgroundColor: "white",
    margin: 15,
    borderRadius: 10,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    alignItems: "center",
    marginBottom: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#180A2E",
  },
  receiptId: {
    fontSize: 14,
    color: "#666",
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: "#e0e0e0",
    marginVertical: 15,
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#180A2E",
    marginBottom: 10,
  },
  courseTitle: {
    fontSize: 16,
    color: "#333",
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 16,
    color: "#666",
  },
  detailValue: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  footer: {
    marginTop: 10,
    marginBottom: 20,
  },
  footerText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    fontStyle: "italic",
  },
  buttonContainer: {
    padding: 15,
  },
  shareButton: {
    backgroundColor: "#AA39AD",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 5,
    marginBottom: 10,
  },
  shareButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 10,
  },
  homeButton: {
    backgroundColor: "#180A2E",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 5,
  },
  homeButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 10,
  },
});
