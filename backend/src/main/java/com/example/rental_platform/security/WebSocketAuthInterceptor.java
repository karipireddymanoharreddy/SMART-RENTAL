package com.example.rental_platform.security;

import java.security.Principal;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import com.example.rental_platform.enums.Role;
import com.example.rental_platform.model.User;
import com.example.rental_platform.repository.UserRepository;
import com.example.rental_platform.service.ChatService;

import io.jsonwebtoken.ExpiredJwtException;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class WebSocketAuthInterceptor
                implements ChannelInterceptor {

        // =========================
        // LOGGER
        // =========================

        private static final Logger logger = LoggerFactory.getLogger(
                        WebSocketAuthInterceptor.class);

        // =========================
        // TOPIC PREFIXES
        // =========================

        private static final String BOOKING_TOPIC_PREFIX = "/topic/bookings/";
        private static final String NOTIFICATION_TOPIC_PREFIX = "/topic/notifications/";

        private final JwtUtil jwtUtil;

        private final UserDetailsServiceImpl userDetailsService;

        private final ChatService chatService;

        private final UserRepository userRepository;

        // =========================
        // INTERCEPT STOMP MESSAGE
        // =========================

        @Override
        public Message<?> preSend(

                        Message<?> message,

                        MessageChannel channel) {

                // IMPORTANT:
                // Get accessor from ORIGINAL message

                StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(
                                message,
                                StompHeaderAccessor.class);

                if (accessor == null) {

                        logger.warn(
                                        "STOMP accessor not found");

                        return message;

                }

                StompCommand command = accessor.getCommand();

                logger.info(
                                "STOMP Command: {}",
                                command);

                logger.info(
                                "STOMP Destination: {}",
                                accessor.getDestination());

                logger.info(
                                "STOMP User: {}",
                                accessor.getUser());

                // =========================
                // CONNECT
                // =========================

                if (StompCommand.CONNECT.equals(command)) {

                        authenticateConnection(accessor);

                }

                // =========================
                // SUBSCRIBE
                // =========================

                if (StompCommand.SUBSCRIBE.equals(command)) {

                        validateSubscription(accessor);

                }

                return message;

        }

        // =========================
        // AUTHENTICATE CONNECTION
        // =========================

        private void authenticateConnection(

                        StompHeaderAccessor accessor) {

                try {

                        // =========================
                        // GET AUTH HEADER
                        // =========================

                        String authHeader = accessor.getFirstNativeHeader(
                                        "Authorization");

                        if (authHeader == null ||
                                        !authHeader.startsWith("Bearer ")) {

                                throw new IllegalArgumentException(
                                                "JWT token is required");

                        }

                        // =========================
                        // EXTRACT TOKEN
                        // =========================

                        String token = authHeader.substring(7);

                        // =========================
                        // EXTRACT EMAIL
                        // =========================

                        String email = jwtUtil.extractEmail(token);

                        logger.info(
                                        "WebSocket JWT Email: {}",
                                        email);

                        // =========================
                        // LOAD USER
                        // =========================

                        UserDetails userDetails = userDetailsService
                                        .loadUserByUsername(email);

                        // =========================
                        // VALIDATE JWT
                        // =========================

                        boolean validToken = jwtUtil.validateToken(
                                        token,
                                        userDetails.getUsername());

                        if (!validToken) {

                                throw new IllegalArgumentException(
                                                "Invalid JWT token");

                        }

                        // =========================
                        // CREATE AUTHENTICATION
                        // =========================

                        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                                        userDetails,
                                        null,
                                        userDetails.getAuthorities());

                        // =========================
                        // ATTACH USER TO STOMP SESSION
                        // =========================

                        accessor.setUser(authentication);

                        logger.info(
                                        "WebSocket user authenticated: {}",
                                        authentication.getName());

                }

                catch (ExpiredJwtException ex) {

                        logger.error(
                                        "WebSocket JWT expired: {}",
                                        ex.getMessage());

                        throw new IllegalArgumentException(
                                        "JWT token expired",
                                        ex);

                }

                catch (Exception ex) {

                        logger.error(
                                        "WebSocket authentication failed: {}",
                                        ex.getMessage(),
                                        ex);

                        throw new IllegalArgumentException(
                                        "WebSocket authentication failed: "
                                                        + ex.getMessage(),
                                        ex);

                }

        }

        // =========================
        // VALIDATE SUBSCRIPTION
        // =========================

        private void validateSubscription(

                        StompHeaderAccessor accessor) {

                String destination = accessor.getDestination();

                logger.info(
                                "Validating subscription destination: {}",
                                destination);

                // =========================
                // IGNORE EMPTY DESTINATION
                // =========================

                if (destination == null) {
                        return;
                }

                // =========================
                // VALIDATE NOTIFICATION TOPIC
                // =========================

                if (destination.startsWith(NOTIFICATION_TOPIC_PREFIX)) {
                        Principal principal = accessor.getUser();
                        if (principal == null) {
                                throw new IllegalArgumentException("WebSocket user is not authenticated");
                        }
                        String targetUserIdStr = destination.substring(NOTIFICATION_TOPIC_PREFIX.length());
                        if (targetUserIdStr.isBlank() || !targetUserIdStr.matches("\\d+")) {
                                throw new IllegalArgumentException("Invalid notification destination");
                        }
                        Long targetUserId = Long.valueOf(targetUserIdStr);
                        String userEmail = principal.getName();
                        User user = userRepository.findByEmail(userEmail)
                                        .orElseThrow(() -> new IllegalArgumentException("User not found: " + userEmail));
                        if (!user.getId().equals(targetUserId) && user.getRole() != Role.ADMIN) {
                                throw new IllegalArgumentException("Unauthorized to subscribe to another user's notifications");
                        }
                        logger.info("WebSocket subscription ALLOWED for notifications: userId={}, userEmail={}", targetUserId, userEmail);
                        return;
                }

                // =========================
                // IGNORE OTHER TOPICS
                // =========================

                if (!destination.startsWith(BOOKING_TOPIC_PREFIX)) {
                        return;
                }

                try {

                        // =========================
                        // GET AUTHENTICATED USER
                        // =========================

                        Principal principal = accessor.getUser();

                        logger.info(
                                        "Subscription Principal: {}",
                                        principal);

                        if (principal == null) {

                                throw new IllegalArgumentException(
                                                "WebSocket user is not authenticated");

                        }

                        // =========================
                        // EXTRACT BOOKING ID
                        // =========================

                        String bookingIdValue = destination.substring(
                                        BOOKING_TOPIC_PREFIX.length());

                        logger.info(
                                        "Extracted Booking ID value: {}",
                                        bookingIdValue);

                        if (bookingIdValue.isBlank() ||
                                        !bookingIdValue.matches("\\d+")) {

                                throw new IllegalArgumentException(
                                                "Invalid booking chat destination");

                        }

                        Long bookingId = Long.valueOf(bookingIdValue);

                        // =========================
                        // GET USER EMAIL
                        // =========================

                        String userEmail = principal.getName();

                        logger.info(
                                        "Checking chat access: bookingId={}, userEmail={}",
                                        bookingId,
                                        userEmail);

                        // =========================
                        // VALIDATE BOOKING ACCESS
                        // =========================

                        chatService.validateChatAccess(
                                        bookingId,
                                        userEmail);

                        logger.info(
                                        "WebSocket subscription ALLOWED: bookingId={}, userEmail={}",
                                        bookingId,
                                        userEmail);

                }

                catch (Exception ex) {

                        logger.error(
                                        "WebSocket subscription REJECTED. Destination: {}. Reason: {}",
                                        destination,
                                        ex.getMessage(),
                                        ex);

                        throw ex;

                }

        }

}