package com.example.rental_platform.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

import com.example.rental_platform.security.WebSocketAuthInterceptor;

import lombok.RequiredArgsConstructor;

@Configuration
@EnableWebSocketMessageBroker
@RequiredArgsConstructor
public class WebSocketConfig
        implements WebSocketMessageBrokerConfigurer {

    private final WebSocketAuthInterceptor
            webSocketAuthInterceptor;

    // =========================
    // REGISTER STOMP ENDPOINT
    // =========================

    @Override
    public void registerStompEndpoints(
            StompEndpointRegistry registry) {

        registry
                .addEndpoint("/ws")
                .setAllowedOriginPatterns("*");

    }

    // =========================
    // CONFIGURE MESSAGE BROKER
    // =========================

    @Override
    public void configureMessageBroker(
            MessageBrokerRegistry registry) {

        // Messages sent TO clients
        registry.enableSimpleBroker("/topic");

        // Messages sent FROM clients
        registry.setApplicationDestinationPrefixes("/app");

    }

    // =========================
    // CLIENT INBOUND CHANNEL
    // =========================

    @Override
    public void configureClientInboundChannel(
            ChannelRegistration registration) {

        registration.interceptors(
                webSocketAuthInterceptor);

    }

}