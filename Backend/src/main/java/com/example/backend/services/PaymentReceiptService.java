package com.example.backend.services;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.example.backend.entities.PaymentReceipt;
import com.example.backend.entities.User;
import com.example.backend.entities.curso.Course;
import com.example.backend.repositories.CourseRepository;
import com.example.backend.repositories.PaymentReceiptRepository;
import com.example.backend.repositories.UserRepository;

@Service
public class PaymentReceiptService {

    @Autowired
    private PaymentReceiptRepository paymentReceiptRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CourseRepository courseRepository;

    // Ruta relativa a la carpeta del proyecto
    private final String UPLOAD_DIR = "receipts/";

    public File getReceiptFile(Long id) {
        Optional<PaymentReceipt> receiptOpt = paymentReceiptRepository.findById(id);
        if (!receiptOpt.isPresent() || receiptOpt.get().getReceiptPath() == null) {
            return null;
        }
        return new File(receiptOpt.get().getReceiptPath());
    }

    @Transactional
    public PaymentReceipt saveReceipt(PaymentReceipt receipt, MultipartFile image) {
        try {
            // 1. Guardar la imagen si existe
            if (image != null && !image.isEmpty()) {
                try {
                    // Guardar la imagen en el sistema de archivos
                    String fileName = "receipt_" + receipt.getStudent().getId() + "_" + 
                                    receipt.getCourse().getId() + "_" + 
                                    System.currentTimeMillis() + ".jpg";
                    
                    String projectPath = System.getProperty("user.dir");
                    Path uploadPath = Paths.get(projectPath, "receipts");
                    
                    // Crear directorio si no existe
                    if (!Files.exists(uploadPath)) {
                        Files.createDirectories(uploadPath);
                    }
                    
                    Path filePath = uploadPath.resolve(fileName);
                    Files.write(filePath, image.getBytes());
                    
                    // Guardar solo la ruta en la base de datos
                    receipt.setReceiptPath(filePath.toString());
                    System.out.println("Imagen guardada en: " + filePath.toString());
                } catch (IOException e) {
                    System.err.println("Error al procesar la imagen del recibo: " + e.getMessage());
                    // Continuar sin la imagen si hay error
                }
            }

            // 2. Guardar en la base de datos
            return paymentReceiptRepository.save(receipt);
        } catch (Exception e) {
            System.err.println("Error al crear el recibo: " + e.getMessage());
            throw new RuntimeException("Error al crear el recibo: " + e.getMessage());
        }
    }

    private String savePdfReceipt(PaymentReceipt receipt) {
        try {
            // Obtener la ruta absoluta del proyecto
            String projectPath = System.getProperty("user.dir");
            Path uploadPath = Paths.get(projectPath, UPLOAD_DIR);
            
            // Crear directorio si no existe
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
                System.out.println("Directorio creado en: " + uploadPath.toString());
            }

            // Si ya existe un path, retornarlo
            if (receipt.getReceiptPath() != null) {
                System.out.println("PDF ya existe en: " + receipt.getReceiptPath());
                return receipt.getReceiptPath();
            }

            // Si no hay imagen, retornar null
            if (receipt.getReceiptImage() == null) {
                System.out.println("No hay imagen para guardar");
                return null;
            }

            // Guardar la imagen
            String fileName = "receipt_" + receipt.getStudent().getId() + "_" + 
                            receipt.getCourse().getId() + "_" + 
                            System.currentTimeMillis() + ".jpg";
            Path filePath = uploadPath.resolve(fileName);
            Files.write(filePath, receipt.getReceiptImage());
            System.out.println("Imagen guardada en: " + filePath.toString());

            return filePath.toString();
        } catch (IOException e) {
            System.err.println("Error al guardar archivos: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Error al guardar los archivos del comprobante: " + e.getMessage(), e);
        }
    }

    public PaymentReceipt createReceipt(Long studentId, Long courseId, double amount, String transactionId, MultipartFile file, MultipartFile image) {
        try {
            User student = userRepository.findById(studentId)
                    .orElseThrow(() -> new RuntimeException("Estudiante no encontrado"));
            
            Course course = courseRepository.findById(courseId)
                    .orElseThrow(() -> new RuntimeException("Curso no encontrado"));

            PaymentReceipt receipt = new PaymentReceipt();
            receipt.setStudent(student);
            receipt.setCourse(course);
            receipt.setAmount(amount);
            receipt.setTransactionId(transactionId);
            receipt.setPaymentDate(LocalDateTime.now());

            System.out.println("Creando recibo para estudiante: " + studentId + ", curso: " + courseId);
            
            return saveReceipt(receipt, image);
        } catch (Exception e) {
            System.err.println("Error al crear el recibo: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Error al crear el comprobante de pago: " + e.getMessage(), e);
        }
    }

    public List<PaymentReceipt> getReceiptsByStudent(Long studentId) {
        return paymentReceiptRepository.findByStudentId(studentId);
    }

    public Optional<PaymentReceipt> getReceiptById(Long id) {
        return paymentReceiptRepository.findById(id);
    }

    public String getReceiptImageBase64(Long id) {
        PaymentReceipt receipt = paymentReceiptRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Comprobante no encontrado"));
        
        if (receipt.getReceiptImage() != null) {
            return Base64.getEncoder().encodeToString(receipt.getReceiptImage());
        }
        return null;
    }

    public List<PaymentReceipt> getAllReceipts() {
        return paymentReceiptRepository.findAll();
    }

    public List<PaymentReceipt> getReceiptsByCourseId(Long courseId) {
        return paymentReceiptRepository.findByCourseId(courseId);
    }

    public void deleteReceipt(Long id) {
        PaymentReceipt receipt = paymentReceiptRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Comprobante no encontrado"));
        
        // Eliminar archivo físico si existe
        if (receipt.getReceiptPath() != null) {
            try {
                Files.deleteIfExists(Paths.get(receipt.getReceiptPath()));
            } catch (IOException e) {
                // Log error pero continuar con la eliminación del registro
            }
        }
        
        paymentReceiptRepository.delete(receipt);
    }

    @Transactional
    public void updateReceiptImage(Long id, MultipartFile image) {
        try {
            PaymentReceipt receipt = paymentReceiptRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Comprobante no encontrado"));

            if (image != null && !image.isEmpty()) {
                // Guardar la imagen en el sistema de archivos
                String fileName = "receipt_" + receipt.getStudent().getId() + "_" + 
                                receipt.getCourse().getId() + "_" + 
                                System.currentTimeMillis() + ".jpg";
                
                String projectPath = System.getProperty("user.dir");
                Path uploadPath = Paths.get(projectPath, "receipts");
                
                // Crear directorio si no existe
                if (!Files.exists(uploadPath)) {
                    Files.createDirectories(uploadPath);
                }
                
                Path filePath = uploadPath.resolve(fileName);
                Files.write(filePath, image.getBytes());
                
                // Guardar solo la ruta en la base de datos
                receipt.setReceiptPath(filePath.toString());
                System.out.println("Imagen guardada en: " + filePath.toString());
            }

            paymentReceiptRepository.save(receipt);
        } catch (Exception e) {
            System.err.println("Error al actualizar la imagen del recibo: " + e.getMessage());
            throw new RuntimeException("Error al actualizar la imagen del recibo: " + e.getMessage());
        }
    }
} 