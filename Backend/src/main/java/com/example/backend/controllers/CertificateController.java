package com.example.backend.controllers;

import com.example.backend.entities.User;
import com.example.backend.entities.curso.Certificate;
import com.example.backend.entities.curso.Course;
import com.example.backend.services.CertificateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.Optional;

@RestController
@RequestMapping("/api/certificates")
public class CertificateController {

    @Autowired
    private CertificateService certificateService;

    @GetMapping("/user/{userId}/course/{courseId}")
    public Optional<Certificate> getCertificate(@PathVariable Long userId, @PathVariable Long courseId) {
        User user = new User();
        user.setId(userId);

        Course course = new Course();
        course.setId(courseId);

        return certificateService.getCertificateByUserAndCourse(user, course);
    }

    @PostMapping("/upload/{courseId}")
    public ResponseEntity<Certificate> uploadCertificate(
            @PathVariable Long courseId,
            @RequestParam("file") MultipartFile file) {
        try {
            Certificate certificate = certificateService.saveCertificate(courseId, file);
            return ResponseEntity.ok(certificate);
        } catch (IOException e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/{certificateId}/download")
    public ResponseEntity<Resource> downloadCertificate(@PathVariable Long certificateId) {
        try {
            File certificateFile = certificateService.getCertificateFile(certificateId);
            Resource resource = new FileSystemResource(certificateFile);

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(HttpHeaders.CONTENT_DISPOSITION, 
                            "attachment; filename=\"" + certificateFile.getName() + "\"")
                    .body(resource);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public void deleteCertificate(@PathVariable Long id) {
        certificateService.deleteCertificate(id);
    }
}
