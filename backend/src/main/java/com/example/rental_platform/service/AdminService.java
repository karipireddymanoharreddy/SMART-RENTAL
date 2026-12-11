package com.example.rental_platform.service;

import java.util.List;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Transactional;

import com.example.rental_platform.dto.response.AdminBookingResponse;
import com.example.rental_platform.dto.response.AdminDashboardResponse;
import com.example.rental_platform.dto.response.AdminRentalResponse;
import com.example.rental_platform.dto.response.AdminReviewResponse;
import com.example.rental_platform.dto.response.AdminUserResponse;
import com.example.rental_platform.dto.response.ApiResponse;
import com.example.rental_platform.model.Booking;
import com.example.rental_platform.model.RentalItem;
import com.example.rental_platform.repository.BookingRepository;
import com.example.rental_platform.repository.ChatMessageRepository;
import com.example.rental_platform.repository.NotificationRepository;
import com.example.rental_platform.repository.RentalItemRepository;
import com.example.rental_platform.repository.ReviewRepository;
import com.example.rental_platform.repository.UserRepository;
import com.example.rental_platform.repository.WishlistRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminService {

    // =========================
    // LOGGER
    // =========================
    private static final Logger logger =
            LoggerFactory.getLogger(AdminService.class);

    // =========================
    // DEPENDENCIES
    // =========================
    private final UserRepository userRepository;

    private final RentalItemRepository rentalItemRepository;

    private final BookingRepository bookingRepository;

    private final ReviewRepository reviewRepository;

    private final RentalItemService rentalItemService;

    private final NotificationRepository notificationRepository;

    private final WishlistRepository wishlistRepository;

    private final ChatMessageRepository chatMessageRepository;

    // =========================
    // GET USERS WITH PAGINATION & SORTING
    // =========================
    public ApiResponse<Page<AdminUserResponse>> getAllUsers(
            int page,
            int size,
            String sortBy,
            String direction) {

        logger.info("Admin fetched all users");

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable =
                PageRequest.of(page, size, sort);

        Page<AdminUserResponse> users =
                userRepository.findAll(pageable)
                        .map(user -> AdminUserResponse.builder()
                                .id(user.getId())
                                .name(user.getName())
                                .email(user.getEmail())
                                .phone(user.getPhone())
                                .role(user.getRole())
                                .build());

        return ApiResponse.<Page<AdminUserResponse>>builder()
                .success(true)
                .message("Users fetched successfully")
                .data(users)
                .build();
    }

    // =========================
    // SEARCH USERS
    // =========================
    public ApiResponse<Page<AdminUserResponse>> searchUsers(
            String keyword,
            int page,
            int size,
            String sortBy,
            String direction) {

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable =
                PageRequest.of(page, size, sort);

        Page<AdminUserResponse> users =
                userRepository
                        .findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
                                keyword,
                                keyword,
                                pageable)
                        .map(user -> AdminUserResponse.builder()
                                .id(user.getId())
                                .name(user.getName())
                                .email(user.getEmail())
                                .phone(user.getPhone())
                                .role(user.getRole())
                                .build());

        return ApiResponse.<Page<AdminUserResponse>>builder()
                .success(true)
                .message("Users fetched successfully")
                .data(users)
                .build();
    }

    // =========================
    // DASHBOARD STATISTICS
    // =========================
    public ApiResponse<AdminDashboardResponse> getDashboardStatistics() {

        logger.info("Admin requested dashboard statistics");

        AdminDashboardResponse response =
                AdminDashboardResponse.builder()
                        .totalUsers(userRepository.count())
                        .totalRentalItems(rentalItemRepository.count())
                        .totalBookings(bookingRepository.count())
                        .totalReviews(reviewRepository.count())
                        .build();

        return ApiResponse.<AdminDashboardResponse>builder()
                .success(true)
                .message("Dashboard statistics fetched successfully")
                .data(response)
                .build();
    }

    // =========================
    // GET ALL RENTALS
    // =========================
    public ApiResponse<List<AdminRentalResponse>> getAllRentals() {

        logger.info("Admin fetched all rentals");

        List<AdminRentalResponse> rentals =
                rentalItemRepository.findAll()
                        .stream()
                        .map(item -> AdminRentalResponse.builder()
                                .id(item.getId())
                                .title(item.getTitle())
                                .category(item.getCategory())
                                .pricePerDay(item.getPricePerDay())
                                .location(item.getLocation())
                                .available(item.getAvailable())
                                .ownerName(
                                        item.getOwner() != null
                                                ? item.getOwner().getName()
                                                : "N/A")
                                .build())
                        .collect(Collectors.toList());

        return ApiResponse.<List<AdminRentalResponse>>builder()
                .success(true)
                .message("Rentals fetched successfully")
                .data(rentals)
                .build();
    }

    // =========================
    // GET ALL BOOKINGS
    // =========================
    public ApiResponse<List<AdminBookingResponse>> getAllBookings() {

        logger.info("Admin fetched all bookings");

        List<AdminBookingResponse> bookings =
                bookingRepository.findAll()
                        .stream()
                        .map(booking -> AdminBookingResponse.builder()
                                .id(booking.getId())
                                .rentalTitle(
                                        booking.getRentalItem().getTitle())
                                .renterName(
                                        booking.getRenter().getName())
                                .startDate(
                                        booking.getStartDate())
                                .endDate(
                                        booking.getEndDate())
                                .totalPrice(
                                        booking.getTotalPrice())
                                .status(
                                        booking.getStatus())
                                .build())
                        .toList();

        return ApiResponse.<List<AdminBookingResponse>>builder()
                .success(true)
                .message("Bookings fetched successfully")
                .data(bookings)
                .build();
    }

    // =========================
    // GET ALL REVIEWS
    // =========================
    public ApiResponse<List<AdminReviewResponse>> getAllReviews() {

        logger.info("Admin fetched all reviews");

        List<AdminReviewResponse> reviews =
                reviewRepository.findAll()
                        .stream()
                        .map(review -> AdminReviewResponse.builder()
                                .id(review.getId())
                                .rentalTitle(review.getRentalItem().getTitle())
                                .reviewerName(review.getReviewer().getName())
                                .rating(review.getRating())
                                .comment(review.getComment())
                                .createdAt(review.getCreatedAt())
                                .build())
                        .collect(Collectors.toList());

        return ApiResponse.<List<AdminReviewResponse>>builder()
                .success(true)
                .message("Reviews fetched successfully")
                .data(reviews)
                .build();
    }

    // =========================
    // DELETE USER
    // =========================
    @Transactional
    public ApiResponse<String> deleteUser(Long userId) {

        if (!userRepository.existsById(userId)) {
            throw new IllegalArgumentException("User not found");
        }

        // 1. Delete all rentals owned by this user (handles images, bookings, chat messages, reviews, wishlist)
        List<RentalItem> userRentals = rentalItemRepository.findByOwnerId(userId);
        for (RentalItem item : userRentals) {
            rentalItemService.deleteRentalItem(item.getId());
        }

        // 2. Delete bookings made by this user (as renter)
        List<Booking> userBookings = bookingRepository.findByRenterId(userId);
        if (!userBookings.isEmpty()) {
            List<Long> bookingIds = userBookings.stream().map(Booking::getId).toList();
            chatMessageRepository.deleteByBookingIdIn(bookingIds);
            for (Long bId : bookingIds) {
                reviewRepository.deleteByBookingId(bId);
            }
            bookingRepository.deleteAll(userBookings);
        }

        // 3. Delete wishlists belonging to user
        wishlistRepository.deleteByUserId(userId);

        // 4. Delete reviews written by user
        reviewRepository.deleteByReviewerId(userId);

        // 5. Delete notifications for user
        notificationRepository.deleteByRecipientId(userId);

        // 6. Delete user entity
        userRepository.deleteById(userId);

        logger.warn(
                "Admin deleted user with ID {}",
                userId);

        return ApiResponse.<String>builder()
                .success(true)
                .message("User deleted successfully")
                .data(null)
                .build();
    }

    // =========================
    // DELETE RENTAL
    // =========================
    @Transactional
    public ApiResponse<String> deleteRental(Long rentalId) {

        return rentalItemService.deleteRentalItem(rentalId);

    }

    // =========================
    // DELETE REVIEW
    // =========================
    public ApiResponse<String> deleteReview(Long reviewId) {

        if (!reviewRepository.existsById(reviewId)) {

            throw new IllegalArgumentException("Review not found");

        }

        reviewRepository.deleteById(reviewId);

        logger.warn(
                "Admin deleted review with ID {}",
                reviewId);

        return ApiResponse.<String>builder()
                .success(true)
                .message("Review deleted successfully")
                .data(null)
                .build();
    }
}