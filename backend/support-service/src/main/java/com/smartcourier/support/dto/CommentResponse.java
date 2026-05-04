package com.smartcourier.support.dto;

import java.time.Instant;

public record CommentResponse(
        Long id,
        Long ticketId,
        Long authorId,
        String authorName,
        String message,
        Instant createdAt
) {
}
