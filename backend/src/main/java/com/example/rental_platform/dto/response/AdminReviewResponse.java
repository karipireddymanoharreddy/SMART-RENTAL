package com.example.rental_platform.dto.response;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminReviewResponse {

    // =========================
    // REVIEW ID
    // =========================
    private Long id;

    // =========================
    // RENTAL TITLE
    // =========================
    private String rentalTitle;

    // =========================
    // REVIEWER NAME
    // =========================
    private String reviewerName;

    // =========================
    // RATING
    // =========================
    private Integer rating;

    // =========================
    // COMMENT
    // =========================
    private String comment;

    // =========================
    // CREATED AT
    // =========================
    private LocalDateTime createdAt;

}