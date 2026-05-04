package com.smartcourier.notification.dto;

import com.smartcourier.notification.entity.NotificationStatus;

import java.time.Instant;

public record NotificationResponse(
        Long id,
        Long userId,
        String trackingNumber,
        String title,
        String message,
        NotificationStatus status,
        Instant createdAt
) {
}
