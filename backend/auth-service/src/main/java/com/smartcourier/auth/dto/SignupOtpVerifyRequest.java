package com.smartcourier.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.Set;

public record SignupOtpVerifyRequest(
    @NotBlank String fullName,
    @NotBlank @Email String email,
    @Size(min = 8, max = 64) String password,
    String phoneNumber,
    Set<String> roles,
    @NotBlank String otp
) {}
