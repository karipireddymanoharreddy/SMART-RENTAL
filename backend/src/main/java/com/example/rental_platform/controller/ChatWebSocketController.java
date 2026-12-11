package com.example.rental_platform.controller;

import java.security.Principal;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import com.example.rental_platform.dto.request.WebSocketChatMessageRequest;
import com.example.rental_platform.dto.response.ChatMessageResponse;
import com.example.rental_platform.service.ChatService;

import lombok.RequiredArgsConstructor;

@Controller
@RequiredArgsConstructor
public class ChatWebSocketController {

        private final ChatService chatService;

        private final SimpMessagingTemplate messagingTemplate;

        // =========================
        // SEND REAL-TIME MESSAGE
        // =========================

        @MessageMapping("/chat.send")
        public void sendMessage(

                        WebSocketChatMessageRequest request,

                        Principal principal) {

                // =========================
                // GET AUTHENTICATED USER
                // =========================

                if (principal == null) {

                        throw new IllegalArgumentException(
                                        "WebSocket user is not authenticated");

                }

                String senderEmail = principal.getName();

                // =========================
                // SAVE MESSAGE
                // =========================

                ChatMessageResponse response = chatService.sendWebSocketMessage(

                                request.getBookingId(),

                                request.getMessage(),

                                senderEmail);

                // =========================
                // BROADCAST MESSAGE
                // =========================

                messagingTemplate.convertAndSend(

                                "/topic/bookings/"
                                                + request.getBookingId(),

                                response);

        }

}