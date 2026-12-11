package com.example.rental_platform.dto.response;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminRentalResponse {

    // =========================
    // RENTAL ID
    // =========================
    private Long id;

    // =========================
    // TITLE
    // =========================
    private String title;

    // =========================
    // CATEGORY
    // =========================
    private String category;

    // =========================
    // PRICE PER DAY
    // =========================
    private BigDecimal pricePerDay;

    // =========================
    // LOCATION
    // =========================
    private String location;

    // =========================
    // AVAILABILITY
    // =========================
    private Boolean available;

    // =========================
    // OWNER NAME
    // =========================
    private String ownerName;

}