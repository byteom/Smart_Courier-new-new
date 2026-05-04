package com.smartcourier.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ForgotPasswordOtpVerifyRequest(
    @NotBlank @Email String email,
    @NotBlank String otp,
    @NotBlank @Size(min = 8, max = 64) String newPassword
) {}