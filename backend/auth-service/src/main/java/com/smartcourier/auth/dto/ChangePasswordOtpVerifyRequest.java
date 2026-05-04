package com.smartcourier.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChangePasswordOtpVerifyRequest(
    @NotBlank String otp,
    @NotBlank @Size(min = 8, max = 64) String newPassword
) {}