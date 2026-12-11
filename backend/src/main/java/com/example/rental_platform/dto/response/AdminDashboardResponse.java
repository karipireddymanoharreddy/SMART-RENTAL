package com.example.rental_platform.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardResponse {

    // =========================
    // TOTAL USERS
    // =========================
    private long totalUsers;

    // =========================
    // TOTAL RENTAL ITEMS
    // =========================
    private long totalRentalItems;

    // =========================
    // TOTAL BOOKINGS
    // =========================
    private long totalBookings;

    // =========================
    // TOTAL REVIEWS
    // =========================
    private long totalReviews;

}