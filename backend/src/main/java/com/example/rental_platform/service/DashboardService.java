
package com.example.rental_platform.service;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.example.rental_platform.dto.response.ApiResponse;
import com.example.rental_platform.dto.response.DashboardResponse;
import com.example.rental_platform.enums.BookingStatus;
import com.example.rental_platform.exception.UserNotFoundException;
import com.example.rental_platform.model.User;
import com.example.rental_platform.repository.BookingRepository;
import com.example.rental_platform.repository.RentalItemRepository;
import com.example.rental_platform.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DashboardService {

    // =========================
    // REPOSITORIES
    // =========================
    private final RentalItemRepository rentalItemRepository;

    private final BookingRepository bookingRepository;

    private final UserRepository userRepository;

    // =========================
    // GET LOGGED-IN USER
    // =========================
    private User getLoggedInUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new UserNotFoundException(
                                "User not found"));
    }

    // =========================
    // GET DASHBOARD
    // =========================
    public ApiResponse<DashboardResponse> getDashboard() {

        User user = getLoggedInUser();

        DashboardResponse response =
                DashboardResponse.builder()

                        .totalRentals(
                                rentalItemRepository.countByOwnerId(
                                        user.getId()))

                        .activeRentals(
                                rentalItemRepository.countByOwnerIdAndAvailableTrue(
                                        user.getId()))

                        .pendingBookings(
                                bookingRepository.countByRentalItemOwnerIdAndStatus(
                                        user.getId(),
                                        BookingStatus.PENDING))

                        .approvedBookings(
                                bookingRepository.countByRentalItemOwnerIdAndStatus(
                                        user.getId(),
                                        BookingStatus.APPROVED))

                        .completedBookings(0)

                        .build();

        return ApiResponse.<DashboardResponse>builder()
                .success(true)
                .message("Dashboard loaded successfully")
                .data(response)
                .build();
    }
}