package com.example.backend.services;

import java.time.LocalDateTime;
import java.util.Random;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.example.backend.entities.PasswordResetToken;
import com.example.backend.models.EmailRequest;
import com.example.backend.repositories.PasswordResetTokenRepository;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Autowired
    private PasswordResetTokenRepository tokenRepository;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendResetCode(String email) {
        String token = String.valueOf(new Random().nextInt(900000) + 100000); // Código de 6 dígitos
        LocalDateTime expiration = LocalDateTime.now().plusMinutes(10);

        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setEmail(email);
        resetToken.setToken(token);
        resetToken.setExpirationTime(expiration);
        tokenRepository.save(resetToken);

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("Código de recuperación de contraseña");
        message.setText("Tu código de verificación es: " + token + ". Expira en 10 minutos.");
        mailSender.send(message);
    }

    public void sendEmail(EmailRequest request) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(request.getEmail());
        message.setSubject("Código de verificación");
        message.setText("Tu código de verificación es: " + request.getCode() + "\nFecha: " + request.getDate());
        
        mailSender.send(message);
    }
}
