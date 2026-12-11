package com.example.rental_platform.model;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.example.rental_platform.enums.Role;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    // =========================
    // PRIMARY KEY
    // =========================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // =========================
    // BASIC USER DETAILS
    // =========================

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(unique = true)
    private String phone;

    // =========================
    // ADDITIONAL REGISTRATION DETAILS
    // =========================

    private LocalDate dateOfBirth;

    private String city;

    // =========================
    // TERMS & PRIVACY
    // =========================

    @Builder.Default
    private boolean termsAccepted = false;

    @Builder.Default
    private boolean privacyPolicyAccepted = false;

    // =========================
    // EMAIL VERIFICATION
    // =========================

    @Builder.Default
    private boolean emailVerified = false;

    private String emailOtp;

    private LocalDateTime emailOtpExpiry;

    private LocalDateTime emailOtpLastSentAt;

    // =========================
    // USER ROLE
    // =========================

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Role role = Role.USER;

    // =========================
    // PASSWORD RESET TOKEN
    // =========================

    private String resetPasswordToken;

    // =========================
    // RESET TOKEN EXPIRY
    // =========================

    private LocalDateTime resetPasswordTokenExpiry;
}