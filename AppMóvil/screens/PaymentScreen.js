import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
} from "react-native";
import { initStripe, useStripe } from "@stripe/stripe-react-native";
import axios from "axios";
import { API_URL } from "../services/apiService";
import ViewShot from "react-native-view-shot";

const { width } = Dimensions.get("window");
const MIN_AMOUNT_MXN = 99;

export default function PaymentScreen({ route, navigation }) {
  const { course, studentId } = route.params;
  const [loading, setLoading] = useState(false);
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const viewShotRef = useRef(null);

  const isPriceBelowMinimum = course.price < MIN_AMOUNT_MXN;
  const displayPrice = course.price;
  const chargePrice = isPriceBelowMinimum ? MIN_AMOUNT_MXN : course.price;

  useEffect(() => {
    const initialize = async () => {
      await initStripe({
        publishableKey:
          "pk_test_51R8RjjPJeUAngnhNRTlBgWiAp5i8VNMGhw4vcGN1cEWgrLCTwjGCsttuGUPVvEEeL3o4FtZfCf6SISKO8nqTOgzB00dtioMjwc",
        merchantIdentifier: "merchant.com.yourAppName",
      });
    };
    initialize();

    if (isPriceBelowMinimum) {
      Alert.alert(
        "Información de pago",
        `Este curso tiene un precio de $${displayPrice} MXN, pero el pago mínimo permitido es de $${MIN_AMOUNT_MXN} MXN. Se cobrará el monto mínimo requerido.`,
        [{ text: "Entendido" }]
      );
    }
  }, []);

  const handlePayment = async () => {
    setLoading(true);
    try {
      const amountInCents = Math.round(chargePrice * 100);

      // 1. Crear PaymentIntent
      const response = await fetch(
        `${API_URL}/api/payment/create-payment-intent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: amountInCents, currency: "mxn" }),
        }
      );

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(
          `Error del servidor: ${response.status} - ${errorData}`
        );
      }

      const data = await response.json();

      if (!data.clientSecret) {
        throw new Error("No se pudo crear el intento de pago");
      }

      // 2. Inicializar PaymentSheet
      const { error: initError } = await initPaymentSheet({
        paymentIntentClientSecret: data.clientSecret,
        merchantDisplayName: "Mi Tienda de Cursos",
      });

      if (initError) {
        Alert.alert("Error", initError.message);
        return;
      }

      // 3. Presentar PaymentSheet
      const { error: paymentError } = await presentPaymentSheet();

      if (paymentError) {
        // No mostrar error si el usuario canceló el pago
        if (paymentError.code !== "Canceled") {
          Alert.alert("Error en el pago", paymentError.message);
        }
        return;
      }

      // 4. Registrar el curso después de pago exitoso
      const registerResponse = await axios.post(`${API_URL}/students`, {
        studentId: studentId,
        courseId: course.id,
        completed: false,
      });

      if (registerResponse.status === 200) {
        // 5. Crear comprobante de pago sin imagen
        const formData = new FormData();
        formData.append("studentId", studentId);
        formData.append("courseId", course.id);
        formData.append("amount", chargePrice);
        formData.append(
          "transactionId",
          data.paymentIntentId || "PI-" + Date.now()
        );

        const receiptResponse = await axios.post(
          `${API_URL}/api/payment-receipts`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );

        if (receiptResponse.status === 201) {
          const receiptId = receiptResponse.data.id;

          // 6. Navegar a la pantalla de comprobante
          navigation.navigate("PaymentReceipt", {
            receiptId: receiptId,
            courseTitle: course.title,
            amount: chargePrice,
            transactionId: data.paymentIntentId || "PI-" + Date.now(),
          });
        } else {
          // Si no se pudo crear el comprobante, mostrar mensaje de éxito pero sin comprobante
          Alert.alert("Éxito", "Pago completado y curso registrado", [
            {
              text: "OK",
              onPress: () => {
                navigation.popToTop();
              },
            },
          ]);
        }
      }
    } catch (error) {
      Alert.alert(
        "Error",
        "Ocurrió un error durante el pago: " + (error.message || "Desconocido")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ViewShot ref={viewShotRef} options={{ format: "png", quality: 0.9 }}>
        <View style={styles.courseSummary}>
          <Image
            source={{ uri: `data:image/jpeg;base64,${course.img}` }}
            style={styles.courseImage}
          />
          <Text style={styles.courseTitle}>{course.title}</Text>
          <View style={styles.priceContainer}>
            <Text style={styles.coursePrice}>${displayPrice} MXN</Text>
            {isPriceBelowMinimum && (
              <Text style={styles.minPriceNote}>
                (Se aplicará cargo mínimo de ${MIN_AMOUNT_MXN} MXN)
              </Text>
            )}
          </View>
        </View>
      </ViewShot>

      <TouchableOpacity
        style={styles.payButton}
        onPress={handlePayment}
        disabled={loading}
      >
        <Text style={styles.payButtonText}>
          {loading
            ? "Procesando..."
            : `Pagar ${
                isPriceBelowMinimum ? MIN_AMOUNT_MXN : displayPrice
              } MXN`}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "white" },
  courseSummary: { alignItems: "center", marginBottom: 20 },
  courseImage: { width: width * 0.8, height: 150, borderRadius: 10 },
  courseTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 10,
    color: "#333",
  },
  priceContainer: { alignItems: "center", marginTop: 5 },
  coursePrice: { fontSize: 18, color: "#AA39AD" },
  minPriceNote: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
    fontStyle: "italic",
  },
  payButton: {
    backgroundColor: "#180A2E",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 5,
    alignItems: "center",
    marginTop: 20,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
    elevation: 5,
  },
  payButtonText: { color: "white", fontSize: 18, fontWeight: "bold" },
});
