package com.example.rental_platform.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.rental_platform.dto.request.SendMessageRequest;
import com.example.rental_platform.dto.response.ApiResponse;
import com.example.rental_platform.dto.response.ChatMessageResponse;
import com.example.rental_platform.dto.response.ChatPersonResponse;
import com.example.rental_platform.exception.UserNotFoundException;
import com.example.rental_platform.model.Booking;
import com.example.rental_platform.model.ChatMessage;
import com.example.rental_platform.model.User;
import com.example.rental_platform.repository.BookingRepository;
import com.example.rental_platform.repository.ChatMessageRepository;
import com.example.rental_platform.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ChatService {

        private final ChatMessageRepository chatMessageRepository;

        private final BookingRepository bookingRepository;

        private final UserRepository userRepository;

        // =========================
        // SEND MESSAGE
        // =========================

        @Transactional
        public ApiResponse<ChatMessageResponse> sendMessage(

                        Long bookingId,

                        SendMessageRequest request) {

                User currentUser = getCurrentUser();

                Booking booking = bookingRepository
                                .findById(bookingId)
                                .orElseThrow(() -> new RuntimeException(
                                                "Booking not found"));

                // =========================
                // VALIDATE PARTICIPANT
                // =========================

                validateChatParticipant(
                                booking,
                                currentUser);

                // =========================
                // CREATE MESSAGE
                // =========================

                ChatMessage chatMessage = ChatMessage.builder()
                                .booking(booking)
                                .sender(currentUser)
                                .message(
                                                request
                                                                .getMessage()
                                                                .trim())
                                .isRead(false)
                                .build();

                // =========================
                // SAVE MESSAGE
                // =========================

                ChatMessage savedMessage = chatMessageRepository.save(
                                chatMessage);

                ChatMessageResponse response = mapToResponse(savedMessage);

                return ApiResponse
                                .<ChatMessageResponse>builder()
                                .success(true)
                                .message(
                                                "Message sent successfully")
                                .data(response)
                                .build();

        }

        // =========================
        // SEND WEBSOCKET MESSAGE
        // =========================

        @Transactional
        public ChatMessageResponse sendWebSocketMessage(

                        Long bookingId,

                        String message,

                        String senderEmail) {

                // =========================
                // GET WEBSOCKET USER
                // =========================

                User currentUser = userRepository
                                .findByEmail(senderEmail)
                                .orElseThrow(() -> new UserNotFoundException(
                                                "User not found"));

                // =========================
                // GET BOOKING
                // =========================

                Booking booking = bookingRepository
                                .findById(bookingId)
                                .orElseThrow(() -> new RuntimeException(
                                                "Booking not found"));

                // =========================
                // VALIDATE PARTICIPANT
                // =========================

                validateChatParticipant(
                                booking,
                                currentUser);

                // =========================
                // CREATE MESSAGE
                // =========================

                ChatMessage chatMessage = ChatMessage.builder()
                                .booking(booking)
                                .sender(currentUser)
                                .message(message.trim())
                                .isRead(false)
                                .build();

                // =========================
                // SAVE MESSAGE
                // =========================

                ChatMessage savedMessage = chatMessageRepository.save(
                                chatMessage);

                return mapToResponse(
                                savedMessage);

        }

        // =========================
        // GET CONVERSATION
        // =========================

        @Transactional
        public ApiResponse<List<ChatMessageResponse>> getConversation(Long bookingId) {

                User currentUser = getCurrentUser();

                Booking booking = bookingRepository
                                .findById(bookingId)
                                .orElseThrow(() -> new RuntimeException(
                                                "Booking not found"));

                // =========================
                // VALIDATE PARTICIPANT
                // =========================

                validateChatParticipant(
                                booking,
                                currentUser);

                // =========================
                // GET UNREAD MESSAGES
                // FROM OTHER USER
                // =========================

                List<ChatMessage> unreadMessages = chatMessageRepository
                                .findByBookingIdAndSenderIdNotAndIsReadFalse(
                                                bookingId,
                                                currentUser.getId());

                // =========================
                // MARK AS READ
                // =========================

                if (!unreadMessages.isEmpty()) {

                        LocalDateTime readTime = LocalDateTime.now();

                        unreadMessages.forEach(message -> {

                                message.setRead(true);

                                message.setReadAt(readTime);

                        });

                        chatMessageRepository.saveAll(
                                        unreadMessages);

                }

                // =========================
                // LOAD CHAT HISTORY
                // =========================

                List<ChatMessageResponse> messages = chatMessageRepository
                                .findByBookingIdOrderBySentAtAsc(
                                                bookingId)
                                .stream()
                                .map(this::mapToResponse)
                                .toList();

                return ApiResponse
                                .<List<ChatMessageResponse>>builder()
                                .success(true)
                                .message(
                                                "Conversation fetched successfully")
                                .data(messages)
                                .build();

        }

        // =========================
        // VALIDATE CHAT PARTICIPANT
        // =========================

        private void validateChatParticipant(

                        Booking booking,

                        User currentUser) {

                Long currentUserId = currentUser.getId();

                Long renterId = booking
                                .getRenter()
                                .getId();

                Long ownerId = booking
                                .getRentalItem()
                                .getOwner()
                                .getId();

                boolean isRenter = currentUserId.equals(renterId);

                boolean isOwner = currentUserId.equals(ownerId);

                if (!isRenter && !isOwner) {

                        throw new AccessDeniedException(
                                        "You are not allowed to access this chat");

                }

        }

        // =========================
        // CHECK CHAT PARTICIPANT
        // =========================

        @Transactional(readOnly = true)
        public void validateChatAccess(

                        Long bookingId,

                        String userEmail) {

                // =========================
                // GET USER
                // =========================

                User currentUser = userRepository
                                .findByEmail(userEmail)
                                .orElseThrow(() -> new UserNotFoundException(
                                                "User not found"));

                // =========================
                // GET BOOKING
                // =========================

                Booking booking = bookingRepository
                                .findById(bookingId)
                                .orElseThrow(() -> new RuntimeException(
                                                "Booking not found"));

                // =========================
                // VALIDATE PARTICIPANT
                // =========================

                validateChatParticipant(
                                booking,
                                currentUser);

        }

        // =========================
        // GET CHAT PEOPLE LIST
        // =========================

        @Transactional(readOnly = true)
        public ApiResponse<List<ChatPersonResponse>> getChatPeople() {

                User currentUser = getCurrentUser();
                Long currentUserId = currentUser.getId();

                // Get all bookings where this user is renter OR owner
                List<Booking> asRenter = bookingRepository.findByRenterId(currentUserId);
                List<Booking> asOwner = bookingRepository.findByRentalItemOwnerId(currentUserId);

                List<ChatPersonResponse> people = new ArrayList<>();

                // For each booking, check if any messages exist
                for (Booking booking : asRenter) {
                        List<ChatMessage> msgs = chatMessageRepository
                                        .findByBookingIdOrderBySentAtAsc(booking.getId());
                        if (msgs.isEmpty())
                                continue;

                        User otherUser = booking.getRentalItem().getOwner();
                        ChatMessage lastMsg = msgs.get(msgs.size() - 1);
                        long unread = chatMessageRepository
                                        .countByBookingIdAndSenderIdNotAndIsReadFalse(
                                                        booking.getId(), currentUserId);

                        people.add(ChatPersonResponse.builder()
                                        .userId(otherUser.getId())
                                        .name(otherUser.getName())
                                        .bookingId(booking.getId())
                                        .lastMessage(lastMsg.getMessage())
                                        .lastMessageTime(lastMsg.getSentAt())
                                        .unreadCount(unread)
                                        .build());
                }

                for (Booking booking : asOwner) {
                        List<ChatMessage> msgs = chatMessageRepository
                                        .findByBookingIdOrderBySentAtAsc(booking.getId());
                        if (msgs.isEmpty())
                                continue;

                        User otherUser = booking.getRenter();
                        ChatMessage lastMsg = msgs.get(msgs.size() - 1);
                        long unread = chatMessageRepository
                                        .countByBookingIdAndSenderIdNotAndIsReadFalse(
                                                        booking.getId(), currentUserId);

                        people.add(ChatPersonResponse.builder()
                                        .userId(otherUser.getId())
                                        .name(otherUser.getName())
                                        .bookingId(booking.getId())
                                        .lastMessage(lastMsg.getMessage())
                                        .lastMessageTime(lastMsg.getSentAt())
                                        .unreadCount(unread)
                                        .build());
                }

                // Sort by most recent first
                people.sort(Comparator.comparing(
                                ChatPersonResponse::getLastMessageTime,
                                Comparator.nullsLast(Comparator.reverseOrder())));

                return ApiResponse.<List<ChatPersonResponse>>builder()
                                .success(true)
                                .message("Chat people fetched successfully")
                                .data(people)
                                .build();
        }

        // =========================
        // GET CURRENT USER
        // =========================

        private User getCurrentUser() {

                Authentication authentication = SecurityContextHolder
                                .getContext()
                                .getAuthentication();

                if (authentication == null ||
                                !authentication.isAuthenticated()) {

                        throw new AccessDeniedException(
                                        "User is not authenticated");

                }

                String email = authentication.getName();

                return userRepository
                                .findByEmail(email)
                                .orElseThrow(() -> new UserNotFoundException(
                                                "User not found"));

        }

        // =========================
        // MAP ENTITY TO RESPONSE
        // =========================

        private ChatMessageResponse mapToResponse(

                        ChatMessage chatMessage) {

                return ChatMessageResponse
                                .builder()
                                .id(
                                                chatMessage.getId())
                                .bookingId(
                                                chatMessage
                                                                .getBooking()
                                                                .getId())
                                .senderId(
                                                chatMessage
                                                                .getSender()
                                                                .getId())
                                .senderName(
                                                chatMessage
                                                                .getSender()
                                                                .getName())
                                .message(
                                                chatMessage.getMessage())
                                .sentAt(
                                                chatMessage.getSentAt())
                                .isRead(
                                                chatMessage.isRead())
                                .readAt(
                                                chatMessage.getReadAt())
                                .build();

        }

}