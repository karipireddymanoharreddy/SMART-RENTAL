package com.example.rental_platform.model;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(
    name = "rental_items",
    indexes = {
        @Index(name = "idx_rental_category", columnList = "category"),
        @Index(name = "idx_rental_location", columnList = "location"),
        @Index(name = "idx_rental_owner", columnList = "owner_id"),
        @Index(name = "idx_rental_available", columnList = "available"),
        @Index(name = "idx_rental_price", columnList = "pricePerDay")
    }
)
public class RentalItem {

        // =========================
        // PRIMARY KEY
        // =========================

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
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
         * Keep this field for backward compatibility.
         *
         * The first uploaded image will be stored here.
         * Existing frontend pages that use imageUrl will
         * continue working.
         */
        private String imageUrl;

        // =========================
        // MULTIPLE IMAGES
        // =========================
        /*
         * One RentalItem can have multiple images.
         *
         * Example:
         *
         * RentalItem
         * |
         * |-- image 1
         * |-- image 2
         * |-- image 3
         * |-- image 4
         * |-- image 5
         */
        @Builder.Default
        @OneToMany(mappedBy = "rentalItem", cascade = CascadeType.ALL, orphanRemoval = true)
        private List<RentalItemImage> images = new ArrayList<>();

        // =========================
        // REVIEWS
        // =========================

        @Builder.Default
        @OneToMany(mappedBy = "rentalItem", cascade = CascadeType.ALL, orphanRemoval = true)
        private List<Review> reviews = new ArrayList<>();

        // =========================
        // OWNER
        // =========================

        @ManyToOne
        @JoinColumn(name = "owner_id")
        private User owner;
}