package com.example.rental_platform.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ResendEmailOtpRequest {

    // =========================
    // EMAIL
    // =========================

    @Schema(description = "Email address used during registration", example = "manohar@example.com")
    @NotBlank(message = "Email is required")
    @Email(message = "Enter a valid email address")
    private String email;
}