package com.example.rental_platform.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

@Configuration
public class MapTilerConfig {

    @Value("${maptiler.key:}")
    private String apiKey;

    public String getApiKey() {
        return apiKey;
    }

}
