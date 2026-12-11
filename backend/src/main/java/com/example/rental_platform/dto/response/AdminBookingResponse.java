package com.example.rental_platform.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.example.rental_platform.enums.BookingStatus;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminBookingResponse {

    // =========================
    // BOOKING ID
    // =========================
    private Long id;

    // =========================
    // RENTAL TITLE
    // =========================
    private String rentalTitle;

    // =========================
    // RENTER NAME
    // =========================
    private String renterName;

    // =========================
    // START DATE
    // =========================
    private LocalDate startDate;

    // =========================
    // END DATE
    // =========================
    private LocalDate endDate;

    // =========================
    // TOTAL PRICE
    // =========================
    private BigDecimal totalPrice;

    // =========================
    // STATUS
    // =========================
    private BookingStatus status;

}