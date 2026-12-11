package com.example.rental_platform.dto.response;

import java.math.BigDecimal;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RentalItemResponse {

    // =========================
    // RENTAL ID
    // =========================

    private Long id;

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
    // MAIN / LEGACY IMAGE
    // =========================

    /*
     * Keeps the first/main image for
     * backward compatibility with
     * existing frontend code.
     */
    private String imageUrl;

    // =========================
    // ALL RENTAL IMAGES
    // =========================

    /*
     * Contains all uploaded image URLs.
     *
     * Example:
     *
     * [
     * "https://cloudinary.com/image1.jpg",
     * "https://cloudinary.com/image2.jpg",
     * "https://cloudinary.com/image3.jpg",
     * "https://cloudinary.com/image4.jpg",
     * "https://cloudinary.com/image5.jpg"
     * ]
     */
    private List<String> imageUrls;

    // =========================
    // OWNER
    // =========================

    private String ownerName;

    // =========================
    // OWNER PHONE
    // =========================

    /*
     * Phone number of the rental owner.
     */
    private String ownerPhone;
}