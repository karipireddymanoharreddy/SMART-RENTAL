package com.example.rental_platform.dto.response;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatPersonResponse {

    // The other user's ID
    private Long userId;

    // The other user's name
    private String name;

    // The booking that connects them
    private Long bookingId;

    // Last message text (preview)
    private String lastMessage;

    // When the last message was sent
    private LocalDateTime lastMessageTime;

    // Unread message count for current user
    private long unreadCount;

}
