package com.example.backend.services;

import com.example.backend.entities.User;
import com.example.backend.entities.curso.Certificate;
import com.example.backend.entities.curso.Course;
import com.example.backend.repositories.CertificateRepository;
import com.example.backend.repositories.CourseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Optional;

@Service
public class CertificateService {

    @Autowired
    private CertificateRepository certificateRepository;

    @Autowired
    private CourseRepository courseRepository;

    private final String CERTIFICATES_DIR = "src/main/resources/certificates/";

    public Optional<Certificate> getCertificateByUserAndCourse(User user, Course course) {
        return certificateRepository.findByUserAndCourse(user, course);
    }

    public Certificate saveCertificate(Long courseId, MultipartFile file) throws IOException {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Curso no encontrado"));

        // Crear directorio si no existe
        Path certificatesPath = Paths.get(CERTIFICATES_DIR);
        if (!Files.exists(certificatesPath)) {
            Files.createDirectories(certificatesPath);
        }

        // Generar nombre único para el archivo
        String fileName = "certificate_" + courseId + "_" + System.currentTimeMillis() + ".pdf";
        String filePath = CERTIFICATES_DIR + fileName;

        // Guardar el archivo
        Files.copy(file.getInputStream(), Paths.get(filePath));

        // Crear y guardar el certificado en la base de datos
        Certificate certificate = new Certificate();
        certificate.setCourse(course);
        certificate.setFilePath(filePath);
        certificate.setIssueDate(LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")));

        return certificateRepository.save(certificate);
    }

    public File getCertificateFile(Long certificateId) {
        Certificate certificate = certificateRepository.findById(certificateId)
                .orElseThrow(() -> new RuntimeException("Certificado no encontrado"));
        
        File file = new File(certificate.getFilePath());
        if (!file.exists()) {
            throw new RuntimeException("Archivo de certificado no encontrado");
        }
        
        return file;
    }

    public void deleteCertificate(Long id) {
        certificateRepository.deleteById(id);
    }
}
