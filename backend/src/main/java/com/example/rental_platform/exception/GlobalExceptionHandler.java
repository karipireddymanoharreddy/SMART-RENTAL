package com.example.rental_platform.exception;

import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.example.rental_platform.dto.response.ApiResponse;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // =========================
    // LOGGER
    // =========================
    private static final Logger logger =
            LoggerFactory.getLogger(GlobalExceptionHandler.class);

    // =========================
    // USER NOT FOUND
    // =========================
    @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<ApiResponse<Object>> handleUserNotFoundException(
            UserNotFoundException ex) {

        logger.warn("User not found: {}", ex.getMessage());

        return buildErrorResponse(
                ex.getMessage(),
                HttpStatus.NOT_FOUND);
    }

    // =========================
    // EMAIL ALREADY EXISTS
    // =========================
    @ExceptionHandler(EmailAlreadyExistsException.class)
    public ResponseEntity<ApiResponse<Object>> handleEmailAlreadyExistsException(
            EmailAlreadyExistsException ex) {

        logger.warn("Email already exists: {}", ex.getMessage());

        return buildErrorResponse(
                ex.getMessage(),
                HttpStatus.CONFLICT);
    }

    // =========================
    // RENTAL ITEM NOT FOUND
    // =========================
    @ExceptionHandler(RentalItemNotFoundException.class)
    public ResponseEntity<ApiResponse<Object>> handleRentalItemNotFoundException(
            RentalItemNotFoundException ex) {

        logger.warn("Rental item not found: {}", ex.getMessage());

        return buildErrorResponse(
                ex.getMessage(),
                HttpStatus.NOT_FOUND);
    }

    // =========================
    // BOOKING NOT FOUND
    // =========================
    @ExceptionHandler(BookingNotFoundException.class)
    public ResponseEntity<ApiResponse<Object>> handleBookingNotFoundException(
            BookingNotFoundException ex) {

        logger.warn("Booking not found: {}", ex.getMessage());

        return buildErrorResponse(
                ex.getMessage(),
                HttpStatus.NOT_FOUND);
    }

    // =========================
    // ILLEGAL ARGUMENT
    // =========================
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Object>> handleIllegalArgumentException(
            IllegalArgumentException ex) {

        logger.warn("Bad request: {}", ex.getMessage());

        return buildErrorResponse(
                ex.getMessage(),
                HttpStatus.BAD_REQUEST);
    }

    // =========================
    // VALIDATION FAILED
    // =========================
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Object>> handleValidationException(
            MethodArgumentNotValidException ex) {

        String message = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(FieldError::getDefaultMessage)
                .collect(Collectors.joining(", "));

        logger.warn("Validation failed: {}", message);

        return buildErrorResponse(
                message,
                HttpStatus.BAD_REQUEST);
    }

    // =========================
    // ACCESS DENIED
    // =========================
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiResponse<Object>> handleAccessDeniedException(
            AccessDeniedException ex) {

        logger.warn("Access denied.");

        return buildErrorResponse(
                "Access denied. You do not have permission to perform this action.",
                HttpStatus.FORBIDDEN);
    }

    // =========================
    // DATABASE CONSTRAINT VIOLATION
    // =========================
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiResponse<Object>> handleDataIntegrityViolationException(
            DataIntegrityViolationException ex) {

        logger.error("Database constraint violation", ex);

        return buildErrorResponse(
                "Database operation failed due to a constraint violation.",
                HttpStatus.BAD_REQUEST);
    }

    // =========================
    // METHOD NOT SUPPORTED
    // =========================
    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ApiResponse<Object>> handleMethodNotSupported(
            HttpRequestMethodNotSupportedException ex) {

        logger.warn("Method not allowed: {}", ex.getMethod());

        return buildErrorResponse(
                "HTTP method not supported.",
                HttpStatus.METHOD_NOT_ALLOWED);
    }

    // =========================
    // UNEXPECTED ERROR
    // =========================
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Object>> handleException(
            Exception ex) {

        logger.error("Unexpected exception occurred", ex);

        return buildErrorResponse(
                "An unexpected error occurred. Please try again later.",
                HttpStatus.INTERNAL_SERVER_ERROR);
    }

    // =========================
    // COMMON ERROR RESPONSE
    // =========================
    private ResponseEntity<ApiResponse<Object>> buildErrorResponse(
            String message,
            HttpStatus status) {

        ApiResponse<Object> response =
                ApiResponse.builder()
                        .success(false)
                        .message(message)
                        .data(null)
                        .build();

        return ResponseEntity
                .status(status)
                .body(response);
    }

}