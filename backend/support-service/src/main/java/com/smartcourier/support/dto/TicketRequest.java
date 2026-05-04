package com.smartcourier.support.dto;

import com.smartcourier.support.entity.TicketPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record TicketRequest(
        @NotBlank String trackingNumber,
        @NotBlank String subject,
        @NotBlank String description,
        @NotNull TicketPriority priority
) {
}
