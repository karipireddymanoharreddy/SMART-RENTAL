
package com.example.rental_platform.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.rental_platform.dto.response.ApiResponse;
import com.example.rental_platform.dto.response.DashboardResponse;
import com.example.rental_platform.service.DashboardService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    // =========================
    // SERVICE
    // =========================
    private final DashboardService dashboardService;

    // =========================
    // GET OWNER DASHBOARD
    // =========================
    @GetMapping
    public ApiResponse<DashboardResponse> getDashboard() {

        return dashboardService.getDashboard();

    }

}