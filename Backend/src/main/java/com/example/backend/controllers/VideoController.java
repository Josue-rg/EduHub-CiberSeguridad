package com.example.backend.controllers;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/videos")
@CrossOrigin(origins = "*")
public class VideoController {

    private static final String VIDEO_DIRECTORY = "uploads/videos/";
    private static final long MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB
    private static final List<String> ALLOWED_CONTENT_TYPES = Arrays.asList(
        "video/mp4",
        "video/webm",
        "video/ogg"
    );

    @PostMapping("/upload")
    public ResponseEntity<String> uploadVideo(@RequestParam("file") MultipartFile file) {
        try {
            // Validar que el archivo no esté vacío
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body("El archivo está vacío");
            }

            // Validar el tipo de archivo
            String contentType = file.getContentType();
            if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType)) {
                return ResponseEntity.badRequest().body("Tipo de archivo no permitido. Solo se aceptan videos MP4, WebM y OGG");
            }

            // Validar el tamaño del archivo
            if (file.getSize() > MAX_FILE_SIZE) {
                return ResponseEntity.badRequest().body("El archivo es demasiado grande. El tamaño máximo es 500MB");
            }

            // Crear el directorio si no existe
            File directory = new File(VIDEO_DIRECTORY);
            if (!directory.exists() && !directory.mkdirs()) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body("No se pudo crear el directorio para los videos");
            }

            // Generar un nombre único para el archivo
            String originalFilename = file.getOriginalFilename();
            String extension = originalFilename != null ? 
                originalFilename.substring(originalFilename.lastIndexOf(".")) : ".mp4";
            String fileName = UUID.randomUUID().toString() + extension;

            // Guardar el archivo
            Path filePath = Paths.get(VIDEO_DIRECTORY + fileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // Devolver la URL del video
            return ResponseEntity.ok("/videos/" + fileName);

        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al procesar el archivo: " + e.getMessage());
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error inesperado: " + e.getMessage());
        }
    }

    @GetMapping("/{fileName}")
    public ResponseEntity<byte[]> getVideo(@PathVariable String fileName) {
        try {
            Path filePath = Paths.get(VIDEO_DIRECTORY + fileName);
            byte[] videoBytes = Files.readAllBytes(filePath);
            return ResponseEntity.ok()
                    .header("Content-Type", "video/mp4")
                    .header("Accept-Ranges", "bytes")
                    .header("Content-Length", String.valueOf(videoBytes.length))
                    .header("Cache-Control", "no-cache")
                    .body(videoBytes);
        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.notFound().build();
        }
    }
}
