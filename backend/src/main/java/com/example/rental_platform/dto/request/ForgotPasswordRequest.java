package com.example.rental_platform.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ForgotPasswordRequest {

    // =========================
    // USER EMAIL
    // =========================
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email")
    private String email;
}