package com.example.rental_platform.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SendMessageRequest {

    // =========================
    // MESSAGE
    // =========================

    @NotBlank(message = "Message cannot be empty")
    @Size(
            max = 2000,
            message = "Message cannot exceed 2000 characters")
    private String message;

}