package com.example.backend.stripe;

import com.stripe.Stripe;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Component;

@Component
public class StripeConfig {

    @PostConstruct
    public void init() {
        Stripe.apiKey = "sk_test_51R8RjjPJeUAngnhNfB3oVfNHAMBmf6Ngksw8Ej9W5x6cwDGlzTw4vjLKTnUEQMXVT2hDeEDCWD3ksFOsLQdMef9v00gmOsJ2um"; // Clave secreta
    }
}