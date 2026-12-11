package com.example.rental_platform.security;

import java.io.IOException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import io.jsonwebtoken.ExpiredJwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    // =========================
    // LOGGER
    // =========================
    private static final Logger logger =
            LoggerFactory.getLogger(JwtAuthFilter.class);

    private final JwtUtil jwtUtil;
    private final UserDetailsServiceImpl userDetailsService;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        logger.debug("JWT Filter: {}", request.getRequestURI());

        String authHeader = request.getHeader("Authorization");

        // No JWT present
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {

            filterChain.doFilter(request, response);
            return;

        }

        try {

            // Extract Token
            String token = authHeader.substring(7);

            // Extract Email
            String email = jwtUtil.extractEmail(token);

            // Load User
            UserDetails userDetails =
                    userDetailsService.loadUserByUsername(email);

            // Validate Token (skip if already authenticated)
            if (SecurityContextHolder.getContext().getAuthentication() == null
                    && jwtUtil.validateToken(token, userDetails.getUsername())) {

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null,
                                userDetails.getAuthorities());

                authentication.setDetails(
                        new WebAuthenticationDetailsSource()
                                .buildDetails(request));

                SecurityContextHolder
                        .getContext()
                        .setAuthentication(authentication);

                logger.info("User authenticated successfully.");
            }

        }

        catch (ExpiredJwtException ex) {

            logger.warn("JWT Token Expired: {}", ex.getMessage());

            SecurityContextHolder.clearContext();

            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);

            response.setContentType("application/json");

            response.setCharacterEncoding("UTF-8");

            response.setHeader("Cache-Control", "no-store");

            response.getWriter().write("""
                    {
                      "success": false,
                      "message": "JWT Token Expired"
                    }
                    """);

            return;
        }

        catch (Exception ex) {

            logger.warn("Invalid JWT Token: {}", ex.getMessage());

            SecurityContextHolder.clearContext();

            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);

            response.setContentType("application/json");

            response.setCharacterEncoding("UTF-8");

            response.setHeader("Cache-Control", "no-store");

            response.getWriter().write("""
                    {
                      "success": false,
                      "message": "Invalid JWT Token"
                    }
                    """);

            return;
        }

        filterChain.doFilter(request, response);
    }
}