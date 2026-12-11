package com.example.rental_platform.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class WebSocketChatMessageRequest {

    // =========================
    // BOOKING ID
    // =========================

    @NotNull(message = "Booking ID is required")
    private Long bookingId;

    // =========================
    // MESSAGE
    // =========================

    @NotBlank(message = "Message cannot be empty")
    @Size(
            max = 2000,
            message = "Message cannot exceed 2000 characters")
    private String message;

}