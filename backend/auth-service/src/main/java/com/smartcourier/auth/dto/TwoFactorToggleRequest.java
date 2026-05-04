package com.smartcourier.auth.dto;

import jakarta.validation.constraints.NotBlank;

public record TwoFactorToggleRequest(
    @NotBlank String password,
    boolean enabled
) {}
