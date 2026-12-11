
package com.example.rental_platform.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.RequestParam;

import com.example.rental_platform.service.EmailService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/email")
@RequiredArgsConstructor
public class EmailController {

    // =========================
    // EMAIL SERVICE
    // =========================
    private final EmailService emailService;

    // =========================
    // SEND TEST EMAIL
    // =========================
    @GetMapping("/test")
    public String sendTestEmail(@RequestParam(required = false) String to) {

        String recipient = to;

        if (recipient == null || recipient.isBlank()) {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getName())) {
                recipient = auth.getName();
            } else {
                recipient = "test@example.com";
            }
        }

        emailService.sendSimpleEmail(
                recipient,
                "Rental Platform - Test Email",
                """
                Congratulations!

                Your Spring Boot email configuration is working successfully.

                This email was sent from your Rental Platform project.

                Regards,
                Rental Platform Team
                """);

        return "Test email sent successfully to " + recipient;
    }

}