package com.smartcourier.auth.service;

import com.smartcourier.auth.dto.*;
import com.smartcourier.auth.entity.Role;
import com.smartcourier.auth.entity.UserAccount;
import com.smartcourier.auth.exception.TwoFactorRequiredException;
import com.smartcourier.auth.repository.UserAccountRepository;
import com.smartcourier.auth.security.JwtService;
import com.smartcourier.auth.util.RateLimiter;
import com.smartcourier.auth.util.TotpUtil;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AuthService {

    private final UserAccountRepository userAccountRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final RabbitTemplate rabbitTemplate;
    private final TotpUtil totpUtil;
    private final EmailService emailService;
    private final RateLimiter rateLimiter;

    public AuthService(UserAccountRepository userAccountRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtService jwtService,
                       RabbitTemplate rabbitTemplate,
                       TotpUtil totpUtil,
                       EmailService emailService,
                       RateLimiter rateLimiter) {
        this.userAccountRepository = userAccountRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.rabbitTemplate = rabbitTemplate;
        this.totpUtil = totpUtil;
        this.emailService = emailService;
        this.rateLimiter = rateLimiter;
    }

    // --- Legacy direct signup ---

    public AuthResponse signup(SignupRequest request) {
        if (userAccountRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email is already registered");
        }

        UserAccount user = new UserAccount();
        user.setFullName(request.fullName());
        user.setEmail(request.email());
        user.setPhoneNumber(request.phoneNumber());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRoles(resolveRoles(request.roles()));
        user.setTwoFactorEnabled(false);
        UserAccount saved = userAccountRepository.save(user);

        rabbitTemplate.convertAndSend("smartcourier.user.audit", "USER_REGISTERED:" + saved.getEmail());
        return buildAuthResponse(saved);
    }

    // --- Signup with OTP ---

    public void requestSignupOtp(SignupOtpRequest request) {
        if (userAccountRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email is already registered");
        }
        String otp = totpUtil.generateOtp(request.email());
        emailService.sendOtpEmail(request.email(), otp, EmailService.OtpType.SIGNUP);
    }

    public AuthResponse verifySignupOtp(SignupOtpVerifyRequest request) {
        if (!rateLimiter.isAllowed(request.email())) {
            long remaining = rateLimiter.getRemainingBlockSeconds(request.email());
            throw new IllegalArgumentException("Too many failed attempts. Please try again in " + remaining + " seconds.");
        }

        if (!totpUtil.verifyOtp(request.email(), request.otp())) {
            rateLimiter.recordFailure(request.email());
            throw new IllegalArgumentException("Invalid or expired OTP");
        }

        rateLimiter.reset(request.email());

        if (userAccountRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email is already registered");
        }

        UserAccount user = new UserAccount();
        user.setFullName(request.fullName());
        user.setEmail(request.email());
        user.setPhoneNumber(request.phoneNumber());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRoles(resolveRoles(request.roles()));
        user.setTwoFactorEnabled(false);
        UserAccount saved = userAccountRepository.save(user);

        rabbitTemplate.convertAndSend("smartcourier.user.audit", "USER_REGISTERED:" + saved.getEmail());
        return buildAuthResponse(saved);
    }

    // --- Login with Password (checks 2FA) ---

    public AuthResponse login(LoginRequest request) {
        UserAccount user = userAccountRepository.findByEmail(request.email())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password()));

        if (user.isTwoFactorEnabled()) {
            throw new TwoFactorRequiredException(request.email());
        }

        return buildAuthResponse(user);
    }

    public AuthResponse loginWith2fa(Login2faRequest request) {
        if (!rateLimiter.isAllowed(request.email())) {
            long remaining = rateLimiter.getRemainingBlockSeconds(request.email());
            throw new IllegalArgumentException("Too many failed attempts. Please try again in " + remaining + " seconds.");
        }

        UserAccount user = userAccountRepository.findByEmail(request.email())
                .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password()));

        if (!totpUtil.verifyOtp(request.email(), request.otp())) {
            rateLimiter.recordFailure(request.email());
            throw new IllegalArgumentException("Invalid or expired OTP");
        }

        rateLimiter.reset(request.email());
        return buildAuthResponse(user);
    }

    // --- Passwordless Login with OTP ---

    public void requestLoginOtp(OtpRequest request) {
        UserAccount user = userAccountRepository.findByEmail(request.email())
                .orElseThrow(() -> new IllegalArgumentException("Account not found"));

        String otp = totpUtil.generateOtp(request.email());
        emailService.sendOtpEmail(request.email(), otp, EmailService.OtpType.LOGIN);
    }

    public AuthResponse verifyLoginOtp(LoginOtpVerifyRequest request) {
        if (!rateLimiter.isAllowed(request.email())) {
            long remaining = rateLimiter.getRemainingBlockSeconds(request.email());
            throw new IllegalArgumentException("Too many failed attempts. Please try again in " + remaining + " seconds.");
        }

        UserAccount user = userAccountRepository.findByEmail(request.email())
                .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));

        if (!totpUtil.verifyOtp(request.email(), request.otp())) {
            rateLimiter.recordFailure(request.email());
            throw new IllegalArgumentException("Invalid or expired OTP");
        }

        rateLimiter.reset(request.email());
        return buildAuthResponse(user);
    }

    // --- Forgot Password (no auth required) ---

    public void requestForgotPasswordOtp(ForgotPasswordOtpRequest request) {
        UserAccount user = userAccountRepository.findByEmail(request.email())
                .orElseThrow(() -> new IllegalArgumentException("No account found with this email"));
        String otp = totpUtil.generateOtp(request.email());
        emailService.sendOtpEmail(request.email(), otp, EmailService.OtpType.FORGOT_PASSWORD);
    }

    public Map<String, String> verifyForgotPasswordOtp(ForgotPasswordOtpVerifyRequest request) {
        if (!rateLimiter.isAllowed(request.email())) {
            long remaining = rateLimiter.getRemainingBlockSeconds(request.email());
            throw new IllegalArgumentException("Too many failed attempts. Please try again in " + remaining + " seconds.");
        }

        if (!totpUtil.verifyOtp(request.email(), request.otp())) {
            rateLimiter.recordFailure(request.email());
            throw new IllegalArgumentException("Invalid or expired OTP");
        }

        rateLimiter.reset(request.email());

        UserAccount user = userAccountRepository.findByEmail(request.email())
                .orElseThrow(() -> new IllegalArgumentException("Account not found"));

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userAccountRepository.save(user);

        return Map.of("message", "Password reset successfully");
    }

    // --- Change Password (authenticated, OTP-based) ---

    public void requestChangePasswordOtp(Long userId) {
        UserAccount user = userAccountRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        String otp = totpUtil.generateOtp(user.getEmail());
        emailService.sendOtpEmail(user.getEmail(), otp, EmailService.OtpType.CHANGE_PASSWORD);
    }

    public Map<String, String> verifyChangePasswordOtp(Long userId, ChangePasswordOtpVerifyRequest request) {
        UserAccount user = userAccountRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (!rateLimiter.isAllowed(user.getEmail())) {
            long remaining = rateLimiter.getRemainingBlockSeconds(user.getEmail());
            throw new IllegalArgumentException("Too many failed attempts. Please try again in " + remaining + " seconds.");
        }

        if (!totpUtil.verifyOtp(user.getEmail(), request.otp())) {
            rateLimiter.recordFailure(user.getEmail());
            throw new IllegalArgumentException("Invalid or expired OTP");
        }

        rateLimiter.reset(user.getEmail());
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userAccountRepository.save(user);

        return Map.of("message", "Password changed successfully");
    }

    // --- 2FA Toggle ---

    public TwoFactorStatusResponse toggleTwoFactor(Long userId, TwoFactorToggleRequest request) {
        UserAccount user = userAccountRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(user.getEmail(), request.password()));

        user.setTwoFactorEnabled(request.enabled());
        userAccountRepository.save(user);

        return new TwoFactorStatusResponse(user.isTwoFactorEnabled());
    }

    public TwoFactorStatusResponse getTwoFactorStatus(Long userId) {
        UserAccount user = userAccountRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return new TwoFactorStatusResponse(user.isTwoFactorEnabled());
    }

    // --- Existing methods ---

    public List<UserSummaryResponse> getUsers() {
        return userAccountRepository.findAll().stream().map(this::toSummary).toList();
    }

    public UserSummaryResponse getUser(Long id) {
        return userAccountRepository.findById(id).map(this::toSummary)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private AuthResponse buildAuthResponse(UserAccount user) {
        Set<String> roles = user.getRoles().stream().map(Enum::name).collect(Collectors.toSet());
        String token = jwtService.generateToken(user.getEmail(), user.getId(), roles);
        Instant expiresAt = jwtService.extractExpiration(token);
        return new AuthResponse(user.getId(), user.getFullName(), user.getEmail(), roles, token, expiresAt);
    }

    private UserSummaryResponse toSummary(UserAccount user) {
        return new UserSummaryResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhoneNumber(),
                user.getRoles().stream().map(Enum::name).collect(Collectors.toSet()),
                user.getCreatedAt()
        );
    }

    private Set<Role> resolveRoles(Set<String> requestedRoles) {
        if (requestedRoles == null || requestedRoles.isEmpty()) {
            return Set.of(Role.ROLE_CUSTOMER);
        }
        return requestedRoles.stream().map(String::toUpperCase).map(role -> role.startsWith("ROLE_") ? role : "ROLE_" + role)
                .map(Role::valueOf)
                .collect(Collectors.toSet());
    }
}
