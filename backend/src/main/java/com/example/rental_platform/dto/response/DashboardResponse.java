
package com.example.rental_platform.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {

    // =========================
    // TOTAL RENTALS
    // =========================
    private long totalRentals;

    // =========================
    // ACTIVE RENTALS
    // =========================
    private long activeRentals;

    // =========================
    // PENDING BOOKINGS
    // =========================
    private long pendingBookings;

    // =========================
    // APPROVED BOOKINGS
    // =========================
    private long approvedBookings;

    // =========================
    // COMPLETED BOOKINGS
    // =========================
    private long completedBookings;

}