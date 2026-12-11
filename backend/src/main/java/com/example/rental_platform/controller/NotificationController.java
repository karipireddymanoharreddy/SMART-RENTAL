
package com.example.rental_platform.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.rental_platform.dto.response.ApiResponse;
import com.example.rental_platform.dto.response.NotificationResponse;
import com.example.rental_platform.service.NotificationService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@Tag(
    name = "Notifications",
    description = "APIs for managing user notifications"
)
public class NotificationController {

    // =========================
    // SERVICE
    // =========================
    private final NotificationService notificationService;

    // =========================
    // GET MY NOTIFICATIONS
    // =========================
    @Operation(summary = "Get my notifications")
    @GetMapping
    public ApiResponse<List<NotificationResponse>> getMyNotifications() {

        return notificationService.getMyNotifications();
    }

    // =========================
    // MARK NOTIFICATION AS READ
    // =========================
    @Operation(summary = "Mark notification as read")
    @PatchMapping("/{notificationId}/read")
    public ApiResponse<String> markAsRead(
            @PathVariable Long notificationId) {

        return notificationService.markAsRead(notificationId);
    }

    // =========================
    // GET UNREAD COUNT
    // =========================
    @Operation(summary = "Get unread notification count")
    @GetMapping("/unread-count")
    public ApiResponse<Long> getUnreadCount() {

        return notificationService.getUnreadCount();
    }

    // =========================
    // MARK ALL NOTIFICATIONS AS READ
    // =========================
    @Operation(summary = "Mark all notifications as read")
    @PatchMapping("/read-all")
    public ApiResponse<String> markAllAsRead() {

        return notificationService.markAllAsRead();

    }

}