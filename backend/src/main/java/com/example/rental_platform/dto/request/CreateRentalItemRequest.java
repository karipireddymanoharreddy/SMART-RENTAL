package com.example.rental_platform.dto.request;

import java.math.BigDecimal;
import java.util.List;
import org.springframework.web.multipart.MultipartFile;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateRentalItemRequest {

    // =========================
    // RENTAL TITLE
    // =========================

    @NotBlank(message = "Title is required")
    private String title;

    // =========================
    // DESCRIPTION
    // =========================

    @NotBlank(message = "Description is required")
    private String description;

    // =========================
    // CATEGORY
    // =========================

    @NotBlank(message = "Category is required")
    private String category;

    // =========================
    // PRICE PER DAY
    // =========================

    @NotNull(message = "Price per day is required")
    @Positive(message = "Price must be greater than zero")
    private BigDecimal pricePerDay;

    // =========================
    // LOCATION
    // =========================

    @NotBlank(message = "Location is required")
    private String location;

    // =========================
    // OWNER PHONE NUMBER
    // =========================

    // Phone is optional — owner's profile phone is used if not provided
    private String phone;

    // =========================
    // RENTAL IMAGES
    // =========================

    private List<MultipartFile> images;
}