package com.example.rental_platform.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ResetPasswordRequest {

    // =========================
    // RESET TOKEN
    // =========================
    @NotBlank(message = "Reset token is required")
    private String token;

    // =========================
    // NEW PASSWORD
    // =========================
    @NotBlank(message = "Password is required")
    @Size(min = 8,
          message = "Password must be at least 8 characters")
    private String newPassword;
}