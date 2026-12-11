package com.example.rental_platform.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.example.rental_platform.dto.request.CreateRentalItemRequest;
import com.example.rental_platform.dto.request.UpdateRentalItemRequest;
import com.example.rental_platform.dto.response.ApiResponse;
import com.example.rental_platform.dto.response.PaginationResponse;
import com.example.rental_platform.dto.response.RentalItemResponse;
import com.example.rental_platform.exception.RentalItemNotFoundException;
import com.example.rental_platform.exception.UserNotFoundException;
import com.example.rental_platform.model.RentalItem;
import com.example.rental_platform.model.RentalItemImage;
import com.example.rental_platform.model.User;
import com.example.rental_platform.repository.RentalItemRepository;
import com.example.rental_platform.repository.UserRepository;
import com.example.rental_platform.repository.BookingRepository;
import com.example.rental_platform.repository.ChatMessageRepository;
import com.example.rental_platform.repository.WishlistRepository;
import com.example.rental_platform.repository.ReviewRepository;
import com.example.rental_platform.model.Booking;

import com.example.rental_platform.specification.RentalItemSpecification;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RentalItemService {

        private final RentalItemRepository rentalItemRepository;

        private final UserRepository userRepository;

        private final CloudinaryService cloudinaryService;

        private final BookingRepository bookingRepository;
        private final ChatMessageRepository chatMessageRepository;
        private final WishlistRepository wishlistRepository;
        private final ReviewRepository reviewRepository;

        private static final List<String> ALLOWED_SORT_FIELDS = List.of(
                        "id",
                        "title",
                        "pricePerDay",
                        "category",
                        "location");

        // =========================================================
        // CREATE RENTAL ITEM
        // =========================================================

        @Transactional
        public ApiResponse<RentalItemResponse> createRentalItem(
                        CreateRentalItemRequest request) {

                Authentication authentication = SecurityContextHolder
                                .getContext()
                                .getAuthentication();

                String email = authentication.getName();

                User owner = userRepository
                                .findByEmail(email)
                                .orElseThrow(() -> new UserNotFoundException("User not found"));

                if (request.getPhone() != null &&
                                !request.getPhone().isBlank() &&
                                !request.getPhone().equals(owner.getPhone())) {

                        owner.setPhone(request.getPhone());

                        owner = userRepository.save(owner);
                }

                RentalItem rentalItem = RentalItem.builder()
                                .title(request.getTitle())
                                .description(request.getDescription())
                                .category(request.getCategory())
                                .pricePerDay(request.getPricePerDay())
                                .location(request.getLocation())
                                .available(true)
                                .owner(owner)
                                .build();

                List<MultipartFile> images = request.getImages();

                if (images != null && !images.isEmpty()) {

                        boolean firstImageSet = false;

                        for (MultipartFile image : images) {

                                if (image == null || image.isEmpty()) {
                                        continue;
                                }

                                String imageUrl = cloudinaryService.uploadImage(image);

                                if (!firstImageSet) {

                                        rentalItem.setImageUrl(imageUrl);

                                        firstImageSet = true;
                                }

                                RentalItemImage rentalItemImage = RentalItemImage.builder()
                                                .imageUrl(imageUrl)
                                                .rentalItem(rentalItem)
                                                .build();

                                rentalItem
                                                .getImages()
                                                .add(rentalItemImage);
                        }
                }

                rentalItem = rentalItemRepository.save(rentalItem);

                RentalItemResponse response = mapToResponse(rentalItem);

                return ApiResponse
                                .<RentalItemResponse>builder()
                                .success(true)
                                .message("Rental item created successfully")
                                .data(response)
                                .build();
        }

        @Transactional(readOnly = true)
        public ApiResponse<List<RentalItemResponse>> getAllRentalItems() {

                List<RentalItemResponse> rentalItems = rentalItemRepository
                                .findAll()
                                .stream()
                                .map(this::mapToResponse)
                                .toList();

                return ApiResponse
                                .<List<RentalItemResponse>>builder()
                                .success(true)
                                .message("Rental items fetched successfully")
                                .data(rentalItems)
                                .build();
        }
        @Transactional(readOnly = true)
        public ApiResponse<PaginationResponse<RentalItemResponse>> getAllRentalItems(
                        int page,
                        int size,
                        String sortBy,
                        String direction,
                        String category,
                        String location,
                        BigDecimal minPrice,
                        BigDecimal maxPrice,
                        String keyword) {

                if (page < 0) {

                        throw new IllegalArgumentException(
                                        "Page number cannot be negative");
                }

                if (size <= 0 || size > 100) {

                        throw new IllegalArgumentException(
                                        "Page size must be between 1 and 100");
                }

                if (!ALLOWED_SORT_FIELDS.contains(sortBy)) {

                        throw new IllegalArgumentException(
                                        "Invalid sort field: " + sortBy);
                }

                direction = direction.trim().toLowerCase();

                Sort sort = direction.equals("desc")
                                ? Sort.by(sortBy).descending()
                                : Sort.by(sortBy).ascending();

                Pageable pageable = PageRequest.of(
                                page,
                                size,
                                sort);

                if (category != null) {
                        category = category.trim();
                }

                if (location != null) {
                        location = location.trim();
                }

                if (keyword != null) {
                        keyword = keyword.trim();
                }

                Specification<RentalItem> specification = Specification
                                .where(
                                                RentalItemSpecification
                                                                .hasCategory(category))
                                .and(
                                                RentalItemSpecification
                                                                .hasLocation(location))
                                .and(
                                                RentalItemSpecification
                                                                .hasPriceBetween(
                                                                                minPrice,
                                                                                maxPrice))
                                .and(
                                                RentalItemSpecification
                                                                .hasTitle(keyword));

                Page<RentalItem> rentalItemPage = rentalItemRepository.findAll(
                                specification,
                                pageable);

                PaginationResponse<RentalItemResponse> response = PaginationResponse
                                .<RentalItemResponse>builder()
                                .content(
                                                rentalItemPage
                                                                .getContent()
                                                                .stream()
                                                                .map(this::mapToResponse)
                                                                .toList())
                                .currentPage(
                                                rentalItemPage.getNumber())
                                .pageSize(
                                                rentalItemPage.getSize())
                                .totalPages(
                                                rentalItemPage.getTotalPages())
                                .totalElements(
                                                rentalItemPage.getTotalElements())
                                .first(
                                                rentalItemPage.isFirst())
                                .last(
                                                rentalItemPage.isLast())
                                .build();

                return ApiResponse
                                .<PaginationResponse<RentalItemResponse>>builder()
                                .success(true)
                                .message("Rental items fetched successfully")
                                .data(response)
                                .build();
        }

        @Transactional(readOnly = true)
        public ApiResponse<RentalItemResponse> getRentalItemById(
                        Long id) {

                RentalItem rentalItem = rentalItemRepository
                                .findById(id)
                                .orElseThrow(() -> new RentalItemNotFoundException(
                                                "Rental item not found"));

                return ApiResponse
                                .<RentalItemResponse>builder()
                                .success(true)
                                .message("Rental item fetched successfully")
                                .data(mapToResponse(rentalItem))
                                .build();
        }

        @Transactional
        public ApiResponse<RentalItemResponse> updateRentalItem(
                        Long id,
                        UpdateRentalItemRequest request) {

                RentalItem rentalItem = rentalItemRepository
                                .findById(id)
                                .orElseThrow(() -> new RentalItemNotFoundException(
                                                "Rental item not found"));

                if (request.getTitle() != null) {

                        rentalItem.setTitle(
                                        request.getTitle());
                }

                if (request.getDescription() != null) {

                        rentalItem.setDescription(
                                        request.getDescription());
                }

                if (request.getCategory() != null) {

                        rentalItem.setCategory(
                                        request.getCategory());
                }

                if (request.getPricePerDay() != null) {

                        rentalItem.setPricePerDay(
                                        request.getPricePerDay());
                }

                if (request.getLocation() != null) {

                        rentalItem.setLocation(
                                        request.getLocation());
                }

                if (request.getAvailable() != null) {

                        rentalItem.setAvailable(
                                        request.getAvailable());
                }

                List<MultipartFile> newImages = request.getImages();

                boolean hasNewImages = newImages != null &&
                                newImages.stream()
                                                .anyMatch(
                                                                image -> image != null &&
                                                                                !image.isEmpty());

                if (hasNewImages) {

                        if (rentalItem.getImages() != null &&
                                        !rentalItem.getImages().isEmpty()) {

                                for (RentalItemImage oldImage : rentalItem.getImages()) {

                                        if (oldImage.getImageUrl() != null &&
                                                        !oldImage.getImageUrl().isBlank()) {

                                                try {

                                                        cloudinaryService
                                                                        .deleteImage(
                                                                                        oldImage.getImageUrl());

                                                } catch (Exception e) {

                                                        System.err.println(
                                                                        "Failed to delete old "
                                                                                        + "Cloudinary image: "
                                                                                        + e.getMessage());
                                                }
                                        }
                                }

                                rentalItem
                                                .getImages()
                                                .clear();

                        } else {

                                if (rentalItem.getImageUrl() != null &&
                                                !rentalItem.getImageUrl().isBlank()) {

                                        try {

                                                cloudinaryService
                                                                .deleteImage(
                                                                                rentalItem.getImageUrl());

                                        } catch (Exception e) {

                                                System.err.println(
                                                                "Failed to delete old "
                                                                                + "Cloudinary image: "
                                                                                + e.getMessage());
                                        }
                                }
                        }

                        boolean firstImageSet = false;

                        for (MultipartFile image : newImages) {

                                if (image == null ||
                                                image.isEmpty()) {

                                        continue;
                                }

                                String imageUrl = cloudinaryService
                                                .uploadImage(image);

                                if (!firstImageSet) {

                                        rentalItem
                                                        .setImageUrl(imageUrl);

                                        firstImageSet = true;
                                }

                                RentalItemImage rentalItemImage = RentalItemImage.builder()
                                                .imageUrl(imageUrl)
                                                .rentalItem(rentalItem)
                                                .build();

                                rentalItem
                                                .getImages()
                                                .add(rentalItemImage);
                        }

                        if (!firstImageSet &&
                                        rentalItem.getImages().isEmpty()) {

                                rentalItem.setImageUrl(null);
                        }
                }

                rentalItem = rentalItemRepository.save(
                                rentalItem);

                return ApiResponse
                                .<RentalItemResponse>builder()
                                .success(true)
                                .message(
                                                "Rental item updated successfully")
                                .data(
                                                mapToResponse(rentalItem))
                                .build();
        }

        @Transactional(readOnly = true)
        public ApiResponse<Page<RentalItemResponse>> getRentalItems(
                        int page,
                        int size,
                        String sortBy,
                        String direction) {

                Pageable pageable = PageRequest.of(
                                page,
                                size,
                                Sort.by(
                                                Sort.Direction.fromString(
                                                                direction),
                                                sortBy));

                Page<RentalItemResponse> rentalItems = rentalItemRepository
                                .findAll(pageable)
                                .map(this::mapToResponse);

                return ApiResponse
                                .<Page<RentalItemResponse>>builder()
                                .success(true)
                                .message(
                                                "Rental items fetched successfully")
                                .data(rentalItems)
                                .build();
        }

        @Transactional(readOnly = true)
        public ApiResponse<List<RentalItemResponse>> searchRentalItems(
                        String keyword) {

                List<RentalItemResponse> rentalItems = rentalItemRepository
                                .findByTitleContainingIgnoreCase(
                                                keyword)
                                .stream()
                                .map(this::mapToResponse)
                                .toList();

                return ApiResponse
                                .<List<RentalItemResponse>>builder()
                                .success(true)
                                .message(
                                                "Rental items fetched successfully")
                                .data(rentalItems)
                                .build();
        }

        public ApiResponse<List<RentalItemResponse>> searchRentalItemsByCategory(
                        String category) {

                List<RentalItemResponse> rentalItems = rentalItemRepository
                                .findByCategoryIgnoreCase(
                                                category)
                                .stream()
                                .map(this::mapToResponse)
                                .toList();

                return ApiResponse
                                .<List<RentalItemResponse>>builder()
                                .success(true)
                                .message(
                                                "Rental items fetched successfully")
                                .data(rentalItems)
                                .build();
        }

        public ApiResponse<List<RentalItemResponse>> filterRentalItemsByLocation(
                        String location) {

                List<RentalItemResponse> rentalItems = rentalItemRepository
                                .findByLocationIgnoreCase(
                                                location)
                                .stream()
                                .map(this::mapToResponse)
                                .toList();

                return ApiResponse
                                .<List<RentalItemResponse>>builder()
                                .success(true)
                                .message(
                                                "Rental items fetched successfully")
                                .data(rentalItems)
                                .build();
        }

        public ApiResponse<List<RentalItemResponse>> filterRentalItemsByPriceRange(
                        BigDecimal minPrice,
                        BigDecimal maxPrice) {

                List<RentalItemResponse> rentalItems = rentalItemRepository
                                .findByPricePerDayBetween(
                                                minPrice,
                                                maxPrice)
                                .stream()
                                .map(this::mapToResponse)
                                .toList();

                return ApiResponse
                                .<List<RentalItemResponse>>builder()
                                .success(true)
                                .message(
                                                "Rental items fetched successfully")
                                .data(rentalItems)
                                .build();
        }

        public ApiResponse<List<RentalItemResponse>> filterRentalItems(
                        String keyword,
                        String category,
                        String location,
                        BigDecimal minPrice,
                        BigDecimal maxPrice,
                        String sortBy,
                        String direction) {

                Specification<RentalItem> specification = Specification
                                .where(
                                                RentalItemSpecification
                                                                .hasTitle(keyword))
                                .and(
                                                RentalItemSpecification
                                                                .hasCategory(category))
                                .and(
                                                RentalItemSpecification
                                                                .hasLocation(location))
                                .and(
                                                RentalItemSpecification
                                                                .hasPriceBetween(
                                                                                minPrice,
                                                                                maxPrice));

                Sort sort = direction.equalsIgnoreCase("desc")
                                ? Sort.by(sortBy).descending()
                                : Sort.by(sortBy).ascending();

                List<RentalItemResponse> rentalItems = rentalItemRepository
                                .findAll(
                                                specification,
                                                sort)
                                .stream()
                                .map(this::mapToResponse)
                                .toList();

                return ApiResponse
                                .<List<RentalItemResponse>>builder()
                                .success(true)
                                .message(
                                                "Rental items fetched successfully")
                                .data(rentalItems)
                                .build();
        }

        // =========================================================
        // DELETE RENTAL ITEM
        // =========================================================

        @Transactional
        public ApiResponse<String> deleteRentalItem(Long id) {

                // =========================================================
                // 1. FIND RENTAL ITEM
                // =========================================================

                RentalItem rentalItem = rentalItemRepository
                                .findById(id)
                                .orElseThrow(() -> new RentalItemNotFoundException(
                                                "Rental item not found"));

                Long rentalItemId = rentalItem.getId();

                // =========================================================
                // 2. DELETE IMAGES FROM CLOUDINARY
                // =========================================================

                if (rentalItem.getImages() != null &&
                                !rentalItem.getImages().isEmpty()) {

                        for (RentalItemImage image : rentalItem.getImages()) {

                                if (image.getImageUrl() != null &&
                                                !image.getImageUrl().isBlank()) {

                                        try {

                                                cloudinaryService.deleteImage(
                                                                image.getImageUrl());

                                        } catch (Exception e) {

                                                System.err.println(
                                                                "Failed to delete image from Cloudinary: "
                                                                                + e.getMessage());
                                        }
                                }
                        }

                } else {

                        if (rentalItem.getImageUrl() != null &&
                                        !rentalItem.getImageUrl().isBlank()) {

                                try {

                                        cloudinaryService.deleteImage(
                                                        rentalItem.getImageUrl());

                                } catch (Exception e) {

                                        System.err.println(
                                                        "Failed to delete image from Cloudinary: "
                                                                        + e.getMessage());
                                }
                        }
                }

                // =========================================================
                // 3. FIND ALL BOOKINGS
                // =========================================================

                List<Long> bookingIds = bookingRepository
                                .findByRentalItemId(rentalItemId)
                                .stream()
                                .map(Booking::getId)
                                .collect(Collectors.toList());

                // =========================================================
                // 4. DELETE CHAT MESSAGES FIRST
                // =========================================================

                if (!bookingIds.isEmpty()) {

                        chatMessageRepository.deleteByBookingIdIn(
                                        bookingIds);
                }

                // =========================================================
                // 5. DELETE REVIEWS, THEN BOOKINGS
                // =========================================================

                reviewRepository.deleteByRentalItemId(
                                rentalItemId);

                bookingRepository.deleteAllById(
                                bookingIds);

                // =========================================================
                // 6. DELETE WISHLIST ENTRIES
                // =========================================================

                wishlistRepository.deleteByRentalItemId(
                                rentalItemId);

                // =========================================================
                // 7. PERSIST PENDING CHANGES
                // =========================================================

                rentalItemRepository.saveAndFlush(rentalItem);

                // =========================================================
                // 8. DELETE RENTAL ITEM
                // =========================================================

                rentalItemRepository.delete(
                                rentalItem);

                // =========================================================
                // 9. RESPONSE
                // =========================================================

                return ApiResponse
                                .<String>builder()
                                .success(true)
                                .message(
                                                "Rental item deleted successfully")
                                .data(
                                                "Deleted Successfully")
                                .build();
        }

        @Transactional(readOnly = true)
        public ApiResponse<List<RentalItemResponse>> getMyRentalItems() {

                Authentication authentication = SecurityContextHolder
                                .getContext()
                                .getAuthentication();

                String email = authentication.getName();

                User owner = userRepository
                                .findByEmail(email)
                                .orElseThrow(() -> new UserNotFoundException(
                                                "User not found"));

                List<RentalItemResponse> rentalItems = rentalItemRepository
                                .findByOwnerId(
                                                owner.getId())
                                .stream()
                                .map(this::mapToResponse)
                                .toList();

                return ApiResponse
                                .<List<RentalItemResponse>>builder()
                                .success(true)
                                .message(
                                                "My rental items fetched successfully")
                                .data(rentalItems)
                                .build();
        }

        private RentalItemResponse mapToResponse(
                        RentalItem rentalItem) {

                List<String> imageUrls = rentalItem.getImages() == null
                                ? List.of()
                                : rentalItem
                                                .getImages()
                                                .stream()
                                                .map(
                                                                RentalItemImage::getImageUrl)
                                                .filter(
                                                                url -> url != null &&
                                                                                !url.isBlank())
                                                .toList();

                String ownerName = null;

                String ownerPhone = null;

                if (rentalItem.getOwner() != null) {

                        ownerName = rentalItem
                                        .getOwner()
                                        .getName();

                        ownerPhone = rentalItem
                                        .getOwner()
                                        .getPhone();
                }

                return RentalItemResponse
                                .builder()
                                .id(rentalItem.getId())
                                .title(rentalItem.getTitle())
                                .description(
                                                rentalItem.getDescription())
                                .category(
                                                rentalItem.getCategory())
                                .pricePerDay(
                                                rentalItem.getPricePerDay())
                                .location(
                                                rentalItem.getLocation())
                                .available(
                                                rentalItem.getAvailable())
                                .imageUrl(
                                                rentalItem.getImageUrl())
                                .imageUrls(
                                                imageUrls)
                                .ownerName(
                                                ownerName)
                                .ownerPhone(
                                                ownerPhone)
                                .build();
        }
}