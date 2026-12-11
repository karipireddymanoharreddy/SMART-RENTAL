package com.example.rental_platform.dto.request;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateRentalItemRequest {

    // =========================
    // BASIC INFORMATION
    // =========================

    private String title;

    private String description;

    private String category;

    private BigDecimal pricePerDay;

    private String location;

    private Boolean available;

    // =========================
    // MULTIPLE IMAGES
    // =========================
    /*
     * Allows multiple new images to be uploaded
     * when updating a rental.
     *
     * Example:
     *
     * images[0] -> image 1
     * images[1] -> image 2
     * images[2] -> image 3
     * ...
     */
    private List<MultipartFile> images;
}