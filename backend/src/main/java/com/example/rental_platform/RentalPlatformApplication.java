package com.example.rental_platform;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableCaching
@EnableAsync
public class RentalPlatformApplication {

	public static void main(String[] args) {
		SpringApplication.run(RentalPlatformApplication.class, args);
	}

}
