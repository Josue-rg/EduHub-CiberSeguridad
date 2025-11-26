import React, { useState, useEffect, useLayoutEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
} from "react-native";
import * as Print from "expo-print";
import { shareAsync } from "expo-sharing";
import * as MediaLibrary from "expo-media-library";
import * as Sharing from "expo-sharing";
import { format } from "date-fns";
import { API_URL } from "../services/apiService";
import axios from "axios";
import { useNavigation, CommonActions } from "@react-navigation/native";

const CourseCompletionCertificate = ({ route, navigation }) => {
  const { courseContentList, studentId, onComplete } = route.params;
  const [loading, setLoading] = useState(true);
  const [studentName, setStudentName] = useState("");
  const [courseTitle, setCourseTitle] = useState("");
  const [instructorName, setInstructorName] = useState("");
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [certificateGenerated, setCertificateGenerated] = useState(false);

  const currentDate = format(new Date(), "dd/MM/yyyy");

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => null,
    });
  }, [navigation]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const studentResponse = await axios.get(
          `${API_URL}/users/${studentId}`
        );
        setStudentName(studentResponse.data.name);

        if (
          !courseContentList ||
          !courseContentList[0] ||
          !courseContentList[0].course
        ) {
          throw new Error("Estructura de courseContentList inválida");
        }

        const courseId = courseContentList[0].course.id;
        const courseResponse = await axios.get(
          `${API_URL}/courses/${courseId}`
        );

        setCourseTitle(courseResponse.data.title);
        setInstructorName(courseResponse.data.instructor.name);
        setLoading(false);
      } catch (error) {
        if (!certificateGenerated) {
          Alert.alert(
            "Error",
            "No se pudo cargar la información del certificado. Por favor, intenta nuevamente.",
            [
              {
                text: "OK",
                onPress: () =>
                  navigation.navigate("HomePage", {
                    refreshLists: true,
                    studentId,
                  }),
              },
            ]
          );
        }
        setLoading(false);
      }
    };

    fetchData();
  }, [studentId, courseContentList, certificateGenerated]);

  const generatePDF = async () => {
    if (isGeneratingPDF) return;

    setIsGeneratingPDF(true);
    try {
      if (Platform.OS === "android") {
        const { status } = await MediaLibrary.requestPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            "Permisos requeridos",
            "Se necesitan permisos de almacenamiento para guardar el certificado",
            [{ text: "OK" }]
          );
          return;
        }
      }

      const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            @page {
              size: A4;
              margin: 0;
            }
            body {
              font-family: 'Arial', sans-serif;
              padding: 0;
              margin: 0;
              text-align: center;
              background-color: #fff;
              color: #333;
              width: 100%;
              height: 100%;
            }
            .certificate-container {
              width: 210mm;
              height: 297mm;
              padding: 20mm;
              box-sizing: border-box;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: space-between;
              border: 12px solid #f0f0f0;
              margin: 0 auto;
              position: relative;
              overflow: hidden;
            }
            .content {
              width: 100%;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              flex: 1;
            }
            .logo {
              width: 120px;
              height: 120px;
              margin-bottom: 20px;
              object-fit: contain;
            }
            .title {
              font-size: 36px;
              font-weight: bold;
              color: #000;
              margin: 0;
              padding: 0;
              text-transform: uppercase;
              letter-spacing: 3px;
            }
            .subtitle {
              font-size: 18px;
              margin: 10px 0 40px 0;
            }
            .description {
              font-size: 16px;
              margin: 15px 0;
              width: 100%;
            }
            .recipient {
              font-size: 30px;
              font-style: italic;
              margin: 30px 0;
              color: #000;
              font-weight: bold;
            }
            .course-line {
              width: 80%;
              border-bottom: 1px solid #000;
              margin: 15px auto;
            }
            .course-name {
              font-size: 24px;
              font-style: italic;
              margin: 20px 0;
              font-weight: bold;
            }
            .eduhub {
              font-size: 18px;
              margin: 25px 0;
              font-weight: bold;
            }
            .signature-section {
              margin-top: 60px;
              text-align: center;
            }
            .signature-line {
              width: 200px;
              border-bottom: 2px solid #000;
              margin: 0 auto 10px auto;
            }
            .instructor-name {
              font-weight: bold;
              margin: 5px 0;
              font-size: 18px;
            }
            .instructor-title {
              font-size: 14px;
              margin: 0;
            }
            .footer {
              margin-top: 40px;
              font-size: 14px;
            }
            @media print {
              .certificate-container {
                width: 100%;
                height: 100%;
                border: none;
                padding: 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="certificate-container">
            <div class="content">
              <img src="data:image/jpeg;base64,${
                courseContentList[0]?.course?.img || ""
              }" class="logo" />
              <h1 class="title">Certificado</h1>
              <p class="subtitle">Constancia del curso</p>
              
              <p class="description">El presente certificado se entrega con orgullo a:</p>
              <p class="recipient">${studentName}</p>
              
              <p class="description">Por haber completado exitosamente el curso:</p>
              <div class="course-line"></div>
              <p class="course-name">${courseTitle}</p>
              <div class="course-line"></div>
              
              <p class="eduhub">Eduhub.COM</p>
            </div>
            
            <div class="signature-section">
              <div class="signature-line"></div>
              <p class="instructor-name">${instructorName}</p>
              <p class="instructor-title">Instructor del curso</p>
            </div>
            
            <div class="footer">
              <p>Fecha de finalización: ${currentDate}</p>
            </div>
          </div>
        </body>
      </html>
    `;

      const { uri } = await Print.printToFileAsync({
        html: htmlContent,
        base64: false,
        width: 595.28, // A4 width in points (72 dpi)
        height: 841.89, // A4 height in points (72 dpi)
        fileName: `Certificado_${courseTitle}_${studentName}.pdf`,
      });

      if (Platform.OS === "android") {
        try {
          const asset = await MediaLibrary.createAssetAsync(uri);
          const album = await MediaLibrary.getAlbumAsync("Downloads");

          if (album) {
            await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
          } else {
            await MediaLibrary.createAlbumAsync("Downloads", asset, false);
          }

          Alert.alert("Éxito", "Certificado guardado en la carpeta Downloads", [
            { text: "OK" },
          ]);
        } catch (saveError) {
          if (await Sharing.isAvailableAsync()) {
            await shareAsync(uri);
          } else {
            Alert.alert("Error", "No se pudo guardar el certificado", [
              { text: "OK" },
            ]);
          }
        }
      } else if (await Sharing.isAvailableAsync()) {
        await shareAsync(uri);
      } else {
        Alert.alert(
          "Información",
          "No se puede compartir en este dispositivo",
          [{ text: "OK" }]
        );
      }

      setCertificateGenerated(true);
      return { uri };
    } catch (error) {
      if (!certificateGenerated) {
        Alert.alert(
          "Error",
          `Error al generar el certificado: ${error.message}`,
          [{ text: "OK" }]
        );
      }
      return null;
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleDownload = async () => {
    try {
      const { uri } = await generatePDF();
      await savePDF(uri);
      if (onComplete) {
        onComplete();
      }
    } catch (error) {}
  };

  const handleBack = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: "HomePage",
            params: { refreshLists: true, studentId },
          },
        ],
      })
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Cargando información del estudiante...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.scrollContainer}>
      <View style={styles.container}>
        <View style={styles.certificateContainer}>
          <View style={styles.certificateInner}>
            <Image
              source={require("../assets/images/eduhub.jpeg")}
              style={styles.logo}
              resizeMode="contain"
            />

            <Text style={styles.certificateTitle}>CERTIFICADO</Text>
            <Text style={styles.subtitle}>Constancia del curso</Text>

            <Text style={styles.description}>
              El presente certificado se entrega con orgullo a:
            </Text>

            <Text style={styles.recipientName}>{studentName}</Text>

            <Text style={styles.description}>
              Por haber completado exitosamente el curso:
            </Text>

            <View style={styles.courseLine} />
            <Text style={styles.courseName}>{courseTitle}</Text>
            <View style={styles.courseLine} />

            <Text style={styles.eduhubText}>EduHub.com</Text>

            <View style={styles.signatureSection}>
              <View style={styles.signatureLine} />
              <Text style={styles.instructorName}>{instructorName}</Text>
              <Text style={styles.instructorTitle}>Instructor del curso</Text>
            </View>

            <Text style={styles.dateLabel}>
              Fecha de finalización: {currentDate}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleDownload}
          style={styles.downloadButton}
          disabled={isGeneratingPDF}
        >
          <Text style={styles.downloadButtonText}>
            {isGeneratingPDF ? "Generando..." : "Descargar Certificado en PDF"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backButtonText}>Regresar al Inicio</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  container: {
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    minHeight: "100%",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  certificateContainer: {
    width: "90%",
    aspectRatio: 210 / 297, // Mantener proporción A4
    backgroundColor: "#ffffff",
    borderRadius: 8,
    padding: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 20,
    maxWidth: 400, // Limitar el ancho máximo para pantallas grandes
    alignSelf: "center",
  },
  certificateInner: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#000",
    padding: 8,
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: {
    width: 40,
    height: 40,
    marginBottom: 4,
    marginTop: 4,
  },
  certificateTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
    textAlign: "center",
    marginBottom: 0,
  },
  subtitle: {
    fontSize: 11,
    color: "#333",
    textAlign: "center",
    marginBottom: 12,
  },
  description: {
    fontSize: 10,
    textAlign: "center",
    marginVertical: 3,
    color: "#333",
  },
  recipientName: {
    fontSize: 14,
    fontWeight: "bold",
    fontStyle: "italic",
    color: "#000",
    textAlign: "center",
    marginVertical: 6,
  },
  courseLine: {
    width: "70%",
    height: 1,
    backgroundColor: "#000",
    marginVertical: 3,
  },
  courseName: {
    fontSize: 12,
    fontStyle: "italic",
    color: "#000",
    textAlign: "center",
    marginVertical: 3,
  },
  eduhubText: {
    fontSize: 10,
    color: "#333",
    textAlign: "center",
    marginVertical: 6,
  },
  signatureSection: {
    alignItems: "center",
    marginTop: 12,
  },
  signatureLine: {
    width: 80,
    height: 1,
    backgroundColor: "#000",
    marginBottom: 3,
  },
  instructorName: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#000",
    textAlign: "center",
  },
  instructorTitle: {
    fontSize: 8,
    color: "#333",
    textAlign: "center",
  },
  dateLabel: {
    fontSize: 8,
    color: "#333",
    textAlign: "center",
    marginTop: 6,
  },
  downloadButton: {
    backgroundColor: "#003366",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginTop: 20,
    width: "90%",
    maxWidth: 300,
  },
  downloadButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
  backButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginTop: 12,
    width: "90%",
    maxWidth: 300,
  },
  backButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
});

export default CourseCompletionCertificate;
