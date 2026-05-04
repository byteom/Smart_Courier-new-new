package com.smartcourier.support.dto;

import jakarta.validation.constraints.NotBlank;

public record CommentRequest(
        @NotBlank String message
) {
}
