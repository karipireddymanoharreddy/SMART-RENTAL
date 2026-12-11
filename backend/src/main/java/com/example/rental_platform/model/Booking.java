
package com.example.rental_platform.model;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.example.rental_platform.enums.BookingStatus;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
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
    name = "bookings",
    indexes = {
        @Index(name = "idx_booking_renter", columnList = "renter_id"),
        @Index(name = "idx_booking_rental_item", columnList = "rental_item_id"),
        @Index(name = "idx_booking_status", columnList = "status")
    }
)
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    // =========================
// RENTER
// =========================
@ManyToOne
@JoinColumn(name = "renter_id")
private User renter;


// =========================
// RENTAL ITEM
// =========================
@ManyToOne
@JoinColumn(name = "rental_item_id")
private RentalItem rentalItem;


// =========================
// BOOKING DATES
// =========================
private LocalDate startDate;

private LocalDate endDate;


// =========================
// BOOKING STATUS
// =========================
@Enumerated(EnumType.STRING)
private BookingStatus status;




// =========================
// TOTAL PRICE
// =========================
private BigDecimal totalPrice;


}