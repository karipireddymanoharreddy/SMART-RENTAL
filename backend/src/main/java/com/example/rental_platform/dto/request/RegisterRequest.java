
package com.example.rental_platform.dto.request;

import java.time.LocalDate;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {

        // =========================
        // NAME
        // =========================

        @Schema(description = "Full name of the user", example = "Manohar Reddy")
        @NotBlank(message = "Name is required")
        @Size(min = 3, max = 50, message = "Name must be between 3 and 50 characters")
        private String name;

        // =========================
        // EMAIL
        // =========================

        @Schema(description = "Email address", example = "manohar@example.com")
        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        private String email;

        // =========================
        // PHONE
        // =========================

        @Schema(description = "Mobile number", example = "9000824146")
        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[6-9]\\d{9}$", message = "Enter a valid 10-digit Indian mobile number")
        private String phone;

        // =========================
        // PASSWORD
        // =========================

        @Schema(description = "User password", example = "Password@123")
        @NotBlank(message = "Password is required")
        @Size(min = 8, message = "Password must contain at least 8 characters")
        private String password;

        // =========================
        // CONFIRM PASSWORD
        // =========================

        @Schema(description = "Password confirmation", example = "Password@123")
        @NotBlank(message = "Confirm password is required")
        private String confirmPassword;

        // =========================
        // DATE OF BIRTH
        // =========================

        @Schema(description = "Date of birth", example = "2002-05-17")
        @NotNull(message = "Date of birth is required")
        private LocalDate dateOfBirth;

        // =========================
        // CITY / LOCATION
        // =========================

        @Schema(description = "City or location of the user", example = "Ahmedabad")
        @NotBlank(message = "City / Location is required")
        @Size(min = 2, max = 100, message = "City / Location must be between 2 and 100 characters")
        private String city;

        // =========================
        // TERMS & CONDITIONS
        // =========================

        @Schema(description = "Whether the user accepted the Terms & Conditions", example = "true")
        @AssertTrue(message = "You must accept the Terms & Conditions")
        private boolean termsAccepted;

        // =========================
        // PRIVACY POLICY
        // =========================

        @Schema(description = "Whether the user accepted the Privacy Policy", example = "true")
        @AssertTrue(message = "You must accept the Privacy Policy")
        private boolean privacyPolicyAccepted;
}