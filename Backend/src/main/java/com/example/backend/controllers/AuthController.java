package com.example.backend.controllers;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import com.example.backend.services.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.backend.entities.PasswordResetToken;
import com.example.backend.models.EmailRequest;
import com.example.backend.repositories.PasswordResetTokenRepository;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Value("${emailjs.service_id}")
    private String serviceId;

    @Value("${emailjs.template_id}")
    private String templateId;

    @Value("${emailjs.user_id}")
    private String userId;

    @Autowired
    private PasswordResetTokenRepository tokenRepository;

    @Autowired
    private EmailService emailService; // Agregamos el servicio de email

    @PostMapping("/send-emailjs-code")
    public ResponseEntity<Map<String, String>> sendEmailJSCode(@RequestBody EmailRequest request) {
        try {
            // Guardamos el token en la base de datos
            PasswordResetToken resetToken = new PasswordResetToken();
            resetToken.setEmail(request.getEmail());
            resetToken.setToken(request.getCode());
            resetToken.setExpirationTime(LocalDateTime.now().plusMinutes(10));
            tokenRepository.save(resetToken);
            
            // Devolvemos los datos necesarios para EmailJS
            Map<String, String> response = new HashMap<>();
            response.put("service_id", serviceId);
            response.put("template_id", templateId);
            response.put("user_id", userId);
            response.put("to_email", request.getEmail());
            response.put("code", request.getCode());
            response.put("date", request.getDate());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Error al procesar la solicitud: " + e.getMessage()));
        }
    }

    @PostMapping("/mobile/send-reset-code")
    public ResponseEntity<?> sendMobileResetCode(@RequestBody EmailRequest request) {
        try {
            // Guardamos el token en la base de datos
            PasswordResetToken resetToken = new PasswordResetToken();
            resetToken.setEmail(request.getEmail());
            resetToken.setToken(request.getCode());
            resetToken.setExpirationTime(LocalDateTime.now().plusMinutes(10));
            tokenRepository.save(resetToken);

            // Enviamos el correo usando Spring Mail
            emailService.sendEmail(request);

            return ResponseEntity.ok(Map.of(
                    "message", "Código enviado correctamente",
                    "code", request.getCode()
            ));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Error al enviar el código: " + e.getMessage()));
        }
    }

    

    @PostMapping("/verify-code")
    public ResponseEntity<String> verifyCode(@RequestBody Map<String, String> request) {
        String code = request.get("code");
        Optional<PasswordResetToken> tokenOpt = tokenRepository.findByToken(code);

        if (tokenOpt.isPresent() && tokenOpt.get().getExpirationTime().isAfter(LocalDateTime.now())) {
            String email = tokenOpt.get().getEmail();
            return ResponseEntity.ok("Código válido");
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Código incorrecto o expirado");
        }
    }
}
