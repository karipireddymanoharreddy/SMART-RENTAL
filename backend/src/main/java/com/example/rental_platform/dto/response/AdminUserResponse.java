package com.example.rental_platform.dto.response;

import com.example.rental_platform.enums.Role;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminUserResponse {

    // =========================
    // USER ID
    // =========================
    private Long id;

    // =========================
    // NAME
    // =========================
    private String name;

    // =========================
    // EMAIL
    // =========================
    private String email;

    // =========================
    // PHONE
    // =========================
    private String phone;

    // =========================
    // ROLE
    // =========================
    private Role role;

}