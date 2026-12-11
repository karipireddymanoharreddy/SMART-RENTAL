package com.example.rental_platform.controller;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.rental_platform.dto.response.AdminBookingResponse;
import com.example.rental_platform.dto.response.AdminDashboardResponse;
import com.example.rental_platform.dto.response.AdminRentalResponse;
import com.example.rental_platform.dto.response.AdminReviewResponse;
import com.example.rental_platform.dto.response.AdminUserResponse;
import com.example.rental_platform.dto.response.ApiResponse;
import com.example.rental_platform.service.AdminService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/users")
    public ApiResponse<Page<AdminUserResponse>> getAllUsers(

            @RequestParam(defaultValue = "0")
            int page,

            @RequestParam(defaultValue = "10")
            int size,

            @RequestParam(defaultValue = "id")
            String sortBy,

            @RequestParam(defaultValue = "asc")
            String direction) {

        return adminService.getAllUsers(
                page,
                size,
                sortBy,
                direction);
    }

    // =========================
    // SEARCH USERS
    // =========================
    @GetMapping("/users/search")
    public ApiResponse<Page<AdminUserResponse>> searchUsers(

            @RequestParam String keyword,

            @RequestParam(defaultValue = "0")
            int page,

            @RequestParam(defaultValue = "10")
            int size,

            @RequestParam(defaultValue = "id")
            String sortBy,

            @RequestParam(defaultValue = "asc")
            String direction) {

        return adminService.searchUsers(
                keyword,
                page,
                size,
                sortBy,
                direction);

    }

    @GetMapping("/dashboard")
    public ApiResponse<AdminDashboardResponse> getDashboardStatistics() {

        return adminService.getDashboardStatistics();
    }

    // =========================
    // GET ALL RENTALS
    // =========================
    @GetMapping("/rentals")
    public ApiResponse<List<AdminRentalResponse>> getAllRentals() {

        return adminService.getAllRentals();
    }

    // =========================
    // GET ALL BOOKINGS
    // =========================
    @GetMapping("/bookings")
    public ApiResponse<List<AdminBookingResponse>> getAllBookings() {

        return adminService.getAllBookings();

    }


    // =========================
    // GET ALL REVIEWS
    // =========================
    @GetMapping("/reviews")
    public ApiResponse<List<AdminReviewResponse>> getAllReviews() {

        return adminService.getAllReviews();

    }


    // =========================
    // DELETE USER
    // =========================
    @DeleteMapping("/users/{userId}")
    public ApiResponse<String> deleteUser(
            @PathVariable Long userId) {

        return adminService.deleteUser(userId);

    }


    // =========================
    // DELETE RENTAL
    // =========================
    @DeleteMapping("/rentals/{rentalId}")
    public ApiResponse<String> deleteRental(
            @PathVariable Long rentalId) {

        return adminService.deleteRental(rentalId);

    }


    // =========================
    // DELETE REVIEW
    // =========================
    @DeleteMapping("/reviews/{reviewId}")
    public ApiResponse<String> deleteReview(
            @PathVariable Long reviewId) {

        return adminService.deleteReview(reviewId);

    }

}