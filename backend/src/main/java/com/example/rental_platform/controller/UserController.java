package com.example.rental_platform.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.rental_platform.dto.request.ChangePasswordRequest;
import com.example.rental_platform.dto.request.UpdateProfileRequest;
import com.example.rental_platform.dto.response.ApiResponse;
import com.example.rental_platform.dto.response.ProfileResponse;
import com.example.rental_platform.service.UserService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/profile")
    public ApiResponse<ProfileResponse> getProfile() {
        return userService.getProfile();
    }

    @PutMapping("/profile")
    public ApiResponse<ProfileResponse> updateProfile(
            @RequestBody UpdateProfileRequest request) {

        return userService.updateProfile(request);
    }

    // =========================
    // CHANGE PASSWORD
    // =========================

    @PutMapping("/change-password")
    public ApiResponse<String> changePassword(
            @RequestBody ChangePasswordRequest request) {

        return userService.changePassword(request);
    }
}