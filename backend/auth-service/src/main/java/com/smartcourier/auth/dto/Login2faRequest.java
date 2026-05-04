package com.smartcourier.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record Login2faRequest(
    @NotBlank @Email String email,
    @NotBlank String password,
    @NotBlank String otp
) {}
