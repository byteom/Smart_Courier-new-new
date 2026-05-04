package com.smartcourier.support.dto;

import com.smartcourier.support.entity.TicketPriority;
import com.smartcourier.support.entity.TicketStatus;

import java.time.Instant;
import java.util.List;

public record TicketResponse(
        Long id,
        String trackingNumber,
        Long customerId,
        String customerEmail,
        String subject,
        String description,
        TicketStatus status,
        TicketPriority priority,
        Instant createdAt,
        Instant updatedAt,
        List<CommentResponse> comments
) {
}
