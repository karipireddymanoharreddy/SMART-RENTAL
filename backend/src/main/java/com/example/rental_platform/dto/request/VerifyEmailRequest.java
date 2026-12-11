package com.example.rental_platform.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class VerifyEmailRequest {

    // =========================
    // EMAIL
    // =========================

    @Schema(description = "Email address used during registration", example = "manohar@example.com")
    @NotBlank(message = "Email is required")
    @Email(message = "Enter a valid email address")
    private String email;

    // =========================
    // EMAIL OTP
    // =========================

    @Schema(description = "6-digit email verification OTP", example = "483921")
    @NotBlank(message = "OTP is required")
    @Pattern(regexp = "^\\d{6}$", message = "OTP must be exactly 6 digits")
    private String otp;
}