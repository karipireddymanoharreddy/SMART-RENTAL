package com.example.rental_platform.service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.rental_platform.dto.request.ForgotPasswordRequest;
import com.example.rental_platform.dto.request.LoginRequest;
import com.example.rental_platform.dto.request.RegisterRequest;
import com.example.rental_platform.dto.request.ResendEmailOtpRequest;
import com.example.rental_platform.dto.request.ResetPasswordRequest;
import com.example.rental_platform.dto.request.VerifyEmailRequest;
import com.example.rental_platform.dto.response.ApiResponse;
import com.example.rental_platform.enums.Role;
import com.example.rental_platform.exception.EmailAlreadyExistsException;
import com.example.rental_platform.exception.UserNotFoundException;
import com.example.rental_platform.model.User;
import com.example.rental_platform.repository.UserRepository;
import com.example.rental_platform.security.JwtUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

        // =========================
        // LOGGER
        // =========================

        private static final Logger logger = LoggerFactory.getLogger(AuthService.class);

        // =========================
        // EMAIL OTP GENERATOR
        // =========================

        private static final SecureRandom secureRandom = new SecureRandom();

        private String generateOtp() {
                return String.format(
                                "%06d",
                                secureRandom.nextInt(1_000_000));
        }

        // =========================
        // DEPENDENCIES
        // =========================

        private final UserRepository userRepository;

        private final PasswordEncoder passwordEncoder;

        private final JwtUtil jwtUtil;

        private final EmailService emailService;

        // =========================
        // REGISTER USER
        // =========================

        public ApiResponse<Object> register(RegisterRequest request) {

                // =========================
                // CHECK EMAIL
                // =========================

                if (userRepository.existsByEmail(request.getEmail())) {

                        throw new EmailAlreadyExistsException(
                                        "Email already exists");
                }

                // =========================
                // CHECK PHONE
                // =========================

                if (userRepository.existsByPhone(request.getPhone())) {

                        throw new IllegalArgumentException(
                                        "Phone number already exists");
                }

                // =========================
                // CHECK PASSWORD
                // =========================

                if (!request.getPassword()
                                .equals(request.getConfirmPassword())) {

                        throw new IllegalArgumentException(
                                        "Password and confirm password do not match");
                }

                // =========================
                // CHECK TERMS
                // =========================

                if (!request.isTermsAccepted()) {

                        throw new IllegalArgumentException(
                                        "You must accept the Terms & Conditions");
                }

                // =========================
                // CHECK PRIVACY POLICY
                // =========================

                if (!request.isPrivacyPolicyAccepted()) {

                        throw new IllegalArgumentException(
                                        "You must accept the Privacy Policy");
                }

                // =========================
                // GENERATE EMAIL OTP
                // =========================

                String emailOtp = generateOtp();

                // =========================
                // EMAIL OTP EXPIRY
                // =========================

                LocalDateTime emailOtpSentAt = LocalDateTime.now();

                LocalDateTime emailOtpExpiry = emailOtpSentAt.plusMinutes(10);

                // =========================
                // CREATE USER
                // =========================

                User user = User.builder()

                                .name(request.getName())

                                .email(request.getEmail())

                                .password(
                                                passwordEncoder.encode(
                                                                request.getPassword()))

                                .phone(request.getPhone())

                                .dateOfBirth(
                                                request.getDateOfBirth())

                                .city(
                                                request.getCity())

                                .termsAccepted(
                                                request.isTermsAccepted())

                                .privacyPolicyAccepted(
                                                request.isPrivacyPolicyAccepted())

                                // =========================
                                // EMAIL VERIFICATION
                                // =========================

                                .emailVerified(false)

                                .emailOtp(emailOtp)

                                .emailOtpExpiry(emailOtpExpiry)

                                .emailOtpLastSentAt(emailOtpSentAt)

                                // =========================
                                // DEFAULT ROLE
                                // =========================

                                .role(Role.USER)

                                .build();

                // =========================
                // SAVE USER
                // =========================

                userRepository.save(user);

                logger.info(
                                "New user registered: {}",
                                user.getEmail());

                // =========================
                // SEND EMAIL VERIFICATION OTP
                // =========================

                emailService.sendSimpleEmail(

                                user.getEmail(),

                                "Verify Your Rental Platform Account",

                                """
                                                Hello %s,

                                                Thank you for registering with Rental Platform.

                                                Your email verification OTP is:

                                                %s

                                                This OTP is valid for 10 minutes.

                                                Please do not share this OTP with anyone.

                                                If you did not create this account, please ignore this email.

                                                Regards,
                                                Rental Platform Team
                                                """.formatted(
                                                user.getName(),
                                                emailOtp));

                // =========================
                // RESPONSE
                // =========================

                return ApiResponse.builder()

                                .success(true)

                                .message(
                                                "User Registered Successfully")

                                .data(null)

                                .build();
        }

        // =========================
        // VERIFY EMAIL
        // =========================

        public ApiResponse<Object> verifyEmail(
                        VerifyEmailRequest request) {

                User user = userRepository
                                .findByEmail(
                                                request.getEmail())
                                .orElseThrow(() -> new UserNotFoundException(
                                                "User not found"));

                // =========================
                // ALREADY VERIFIED
                // =========================

                if (user.isEmailVerified()) {

                        return ApiResponse.builder()

                                        .success(true)

                                        .message(
                                                        "Email already verified")

                                        .data(null)

                                        .build();
                }

                // =========================
                // CHECK OTP EXISTS
                // =========================

                if (user.getEmailOtp() == null) {

                        throw new IllegalArgumentException(
                                        "No email verification OTP found");
                }

                // =========================
                // CHECK OTP MATCH
                // =========================

                if (!user.getEmailOtp()
                                .equals(request.getOtp())) {

                        logger.warn(
                                        "Invalid email OTP attempt for {}",
                                        user.getEmail());

                        throw new IllegalArgumentException(
                                        "Invalid email verification OTP");
                }

                // =========================
                // CHECK OTP EXPIRY
                // =========================

                if (user.getEmailOtpExpiry() == null
                                || user.getEmailOtpExpiry()
                                                .isBefore(LocalDateTime.now())) {

                        throw new IllegalArgumentException(
                                        "Email verification OTP has expired");
                }

                // =========================
                // VERIFY EMAIL
                // =========================

                user.setEmailVerified(true);

                // =========================
                // CLEAR OTP
                // =========================

                user.setEmailOtp(null);

                user.setEmailOtpExpiry(null);

                // =========================
                // SAVE USER
                // =========================

                userRepository.save(user);

                logger.info(
                                "Email verified successfully: {}",
                                user.getEmail());

                // =========================
                // RESPONSE
                // =========================

                return ApiResponse.builder()

                                .success(true)

                                .message(
                                                "Email verified successfully")

                                .data(null)

                                .build();
        }

        // =========================
        // RESEND EMAIL OTP
        // =========================

        public ApiResponse<Object> resendEmailOtp(
                        ResendEmailOtpRequest request) {

                User user = userRepository
                                .findByEmail(
                                                request.getEmail())
                                .orElseThrow(() -> new UserNotFoundException(
                                                "User not found"));

                // =========================
                // ALREADY VERIFIED
                // =========================

                if (user.isEmailVerified()) {

                        return ApiResponse.builder()

                                        .success(true)

                                        .message(
                                                        "Email already verified")

                                        .data(null)

                                        .build();
                }

                // =========================
                // COOLDOWN CHECK
                // =========================

                if (user.getEmailOtpLastSentAt() != null
                                && user.getEmailOtpLastSentAt()
                                                .plusSeconds(60)
                                                .isAfter(LocalDateTime.now())) {

                        throw new IllegalArgumentException(
                                        "Please wait before requesting a new OTP");
                }

                // =========================
                // GENERATE NEW OTP
                // =========================

                String newOtp = generateOtp();

                // =========================
                // OTP EXPIRY
                // =========================

                LocalDateTime otpExpiry = LocalDateTime.now().plusMinutes(10);

                // =========================
                // SAVE NEW OTP
                // =========================

                user.setEmailOtp(newOtp);

                user.setEmailOtpExpiry(otpExpiry);

                user.setEmailOtpLastSentAt(
                                LocalDateTime.now());

                userRepository.save(user);

                // =========================
                // SEND NEW OTP EMAIL
                // =========================

                emailService.sendSimpleEmail(

                                user.getEmail(),

                                "Your New Email Verification OTP",

                                """
                                                Hello %s,

                                                Your new email verification OTP is:

                                                %s

                                                This OTP is valid for 10 minutes.

                                                Please do not share this OTP with anyone.

                                                Regards,
                                                Rental Platform Team
                                                """.formatted(
                                                user.getName(),
                                                newOtp));

                logger.info(
                                "New email OTP sent to {}",
                                user.getEmail());

                // =========================
                // RESPONSE
                // =========================

                return ApiResponse.builder()

                                .success(true)

                                .message(
                                                "A new email verification OTP has been sent")

                                .data(null)

                                .build();
        }

        // =========================
        // LOGIN USER
        // =========================

        public ApiResponse<String> login(
                        LoginRequest request) {

                User user = userRepository
                                .findByEmail(
                                                request.getEmail())
                                .orElse(null);

                if (user == null) {

                        throw new UserNotFoundException(
                                        "User not found");
                }

                // =========================
                // CHECK PASSWORD
                // =========================

                if (!passwordEncoder.matches(

                                request.getPassword(),

                                user.getPassword())) {

                        logger.warn(
                                        "Invalid login attempt for {}",
                                        request.getEmail());

                        throw new IllegalArgumentException(
                                        "Invalid password");
                }

                // =========================
                // CHECK EMAIL VERIFICATION
                // =========================

                if (!user.isEmailVerified()) {

                        logger.warn(
                                        "Login attempted before email verification: {}",
                                        user.getEmail());

                        throw new IllegalArgumentException(
                                        "Please verify your email before logging in");
                }

                // =========================
                // GENERATE JWT
                // =========================

                String token = jwtUtil.generateToken(user);

                logger.info(
                                "User logged in successfully: {}",
                                user.getEmail());

                return ApiResponse.<String>builder()

                                .success(true)

                                .message(
                                                "Login Successful")

                                .data(token)

                                .build();
        }

        // =========================
        // FORGOT PASSWORD
        // =========================

        public ApiResponse<Object> forgotPassword(
                        ForgotPasswordRequest request) {

                User user = userRepository
                                .findByEmail(
                                                request.getEmail())
                                .orElseThrow(() -> new UserNotFoundException(
                                                "User not found"));

                // =========================
                // GENERATE SECURE TOKEN
                // =========================

                String token = UUID.randomUUID().toString();

                // =========================
                // SAVE TOKEN
                // =========================

                user.setResetPasswordToken(token);

                // =========================
                // TOKEN EXPIRY
                // =========================

                user.setResetPasswordTokenExpiry(

                                LocalDateTime.now()
                                                .plusMinutes(15));

                userRepository.save(user);

                logger.info(
                                "Password reset requested for {}",
                                user.getEmail());

                // =========================
                // SEND RESET EMAIL
                // =========================

                emailService.sendSimpleEmail(

                                user.getEmail(),

                                "Reset Your Password",

                                """
                                                Hello %s,

                                                We received a request to reset your password.

                                                Use the following reset token:

                                                %s

                                                This token will expire in 15 minutes.

                                                If you did not request this password reset, you can safely ignore this email.

                                                Regards,
                                                Rental Platform Team
                                                """
                                                .formatted(

                                                                user.getName(),

                                                                token));

                return ApiResponse.builder()

                                .success(true)

                                .message(
                                                "Password reset instructions have been sent to your email.")

                                .data(null)

                                .build();
        }

        // =========================
        // RESET PASSWORD
        // =========================

        public ApiResponse<Object> resetPassword(
                        ResetPasswordRequest request) {

                User user = userRepository

                                .findByResetPasswordToken(
                                                request.getToken())

                                .orElseThrow(() -> new UserNotFoundException(
                                                "Invalid reset token"));

                // =========================
                // CHECK TOKEN EXPIRY
                // =========================

                if (user
                                .getResetPasswordTokenExpiry()
                                .isBefore(
                                                LocalDateTime.now())) {

                        throw new RuntimeException(
                                        "Reset token has expired");
                }

                // =========================
                // UPDATE PASSWORD
                // =========================

                user.setPassword(

                                passwordEncoder.encode(

                                                request.getNewPassword()));

                // =========================
                // CLEAR RESET TOKEN
                // =========================

                user.setResetPasswordToken(null);

                user.setResetPasswordTokenExpiry(null);

                userRepository.save(user);

                logger.info(
                                "Password reset completed for {}",
                                user.getEmail());

                return ApiResponse.builder()

                                .success(true)

                                .message(
                                                "Password reset successfully.")

                                .data(null)

                                .build();
        }
}