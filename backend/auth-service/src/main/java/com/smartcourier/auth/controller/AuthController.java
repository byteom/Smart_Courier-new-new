package com.smartcourier.auth.controller;

import com.smartcourier.auth.dto.*;
import com.smartcourier.auth.exception.TwoFactorRequiredException;
import com.smartcourier.auth.repository.UserAccountRepository;
import com.smartcourier.auth.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final UserAccountRepository userAccountRepository;

    public AuthController(AuthService authService, UserAccountRepository userAccountRepository) {
        this.authService = authService;
        this.userAccountRepository = userAccountRepository;
    }

    // --- Signup with OTP ---

    @PostMapping("/signup/otp-request")
    @ResponseStatus(HttpStatus.OK)
    public Map<String, String> requestSignupOtp(@Valid @RequestBody SignupOtpRequest request) {
        authService.requestSignupOtp(request);
        return Map.of("message", "OTP sent to your email");
    }

    @PostMapping("/signup/otp-verify")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse verifySignupOtp(@Valid @RequestBody SignupOtpVerifyRequest request) {
        return authService.verifySignupOtp(request);
    }

    // --- Legacy signup (kept for backwards compatibility / admin seeding) ---

    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse signup(@Valid @RequestBody SignupRequest request) {
        return authService.signup(request);
    }

    // --- Login ---

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            AuthResponse response = authService.login(request);
            return ResponseEntity.ok(response);
        } catch (TwoFactorRequiredException ex) {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("requiresOtp", true);
            body.put("email", ex.getEmail());
            body.put("message", "Two-factor authentication required");
            return ResponseEntity.status(HttpStatus.ACCEPTED).body(body);
        }
    }

    @PostMapping("/login/2fa")
    public AuthResponse loginWith2fa(@Valid @RequestBody Login2faRequest request) {
        return authService.loginWith2fa(request);
    }

    @PostMapping("/login/otp-request")
    @ResponseStatus(HttpStatus.OK)
    public Map<String, String> requestLoginOtp(@Valid @RequestBody OtpRequest request) {
        authService.requestLoginOtp(request);
        return Map.of("message", "OTP sent to your email");
    }

    @PostMapping("/login/otp-verify")
    public AuthResponse verifyLoginOtp(@Valid @RequestBody LoginOtpVerifyRequest request) {
        return authService.verifyLoginOtp(request);
    }

    // --- 2FA ---

    @PostMapping("/2fa/toggle")
    public TwoFactorStatusResponse toggleTwoFactor(@Valid @RequestBody TwoFactorToggleRequest request, Authentication authentication) {
        Long userId = extractUserId(authentication);
        return authService.toggleTwoFactor(userId, request);
    }

    @GetMapping("/2fa/status")
    public TwoFactorStatusResponse getTwoFactorStatus(Authentication authentication) {
        Long userId = extractUserId(authentication);
        return authService.getTwoFactorStatus(userId);
    }

    // --- Forgot Password (no auth required) ---

    @PostMapping("/forgot-password/otp-request")
    @ResponseStatus(HttpStatus.OK)
    public Map<String, String> requestForgotPasswordOtp(@Valid @RequestBody ForgotPasswordOtpRequest request) {
        authService.requestForgotPasswordOtp(request);
        return Map.of("message", "OTP sent to your email");
    }

    @PostMapping("/forgot-password/otp-verify")
    public Map<String, String> verifyForgotPasswordOtp(@Valid @RequestBody ForgotPasswordOtpVerifyRequest request) {
        return authService.verifyForgotPasswordOtp(request);
    }

    // --- Change Password (authenticated, OTP-based) ---

    @PostMapping("/change-password/otp-request")
    @ResponseStatus(HttpStatus.OK)
    public Map<String, String> requestChangePasswordOtp(Authentication authentication) {
        Long userId = extractUserId(authentication);
        authService.requestChangePasswordOtp(userId);
        return Map.of("message", "OTP sent to your email");
    }

    @PostMapping("/change-password/otp-verify")
    public Map<String, String> verifyChangePasswordOtp(@Valid @RequestBody ChangePasswordOtpVerifyRequest request,
                                                         Authentication authentication) {
        Long userId = extractUserId(authentication);
        return authService.verifyChangePasswordOtp(userId, request);
    }

    // --- Users ---

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserSummaryResponse> getUsers() {
        return authService.getUsers();
    }

    @GetMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public UserSummaryResponse getUser(@PathVariable Long id) {
        return authService.getUser(id);
    }

    private Long extractUserId(Authentication authentication) {
        String email = authentication.getName();
        return userAccountRepository.findByEmail(email)
                .map(u -> u.getId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }
}
