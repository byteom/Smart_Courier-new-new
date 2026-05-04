package com.smartcourier.notification.service;

import com.smartcourier.notification.dto.NotificationResponse;
import com.smartcourier.notification.entity.Notification;
import com.smartcourier.notification.entity.NotificationStatus;
import com.smartcourier.notification.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository repository;

    public NotificationService(NotificationRepository repository) {
        this.repository = repository;
    }

    public void createNotification(Long userId, String trackingNumber, String title, String message) {
        Notification n = new Notification();
        n.setUserId(userId);
        n.setTrackingNumber(trackingNumber);
        n.setTitle(title);
        n.setMessage(message);
        n.setStatus(NotificationStatus.UNREAD);
        repository.save(n);
    }

    public List<NotificationResponse> getMyNotifications(Long userId) {
        return repository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse).toList();
    }

    public List<NotificationResponse> getUnreadNotifications(Long userId) {
        return repository.findByUserIdAndStatusOrderByCreatedAtDesc(userId, NotificationStatus.UNREAD).stream()
                .map(this::toResponse).toList();
    }

    public long getUnreadCount(Long userId) {
        return repository.countByUserIdAndStatus(userId, NotificationStatus.UNREAD);
    }

    @Transactional
    public void markAsRead(Long notificationId, Long userId) {
        Notification n = repository.findById(notificationId)
                .orElseThrow(() -> new IllegalArgumentException("Notification not found"));
        if (!n.getUserId().equals(userId)) {
            throw new IllegalArgumentException("Access denied");
        }
        n.setStatus(NotificationStatus.READ);
        repository.save(n);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        List<Notification> unread = repository.findByUserIdAndStatusOrderByCreatedAtDesc(userId, NotificationStatus.UNREAD);
        unread.forEach(n -> n.setStatus(NotificationStatus.READ));
        repository.saveAll(unread);
    }

    private NotificationResponse toResponse(Notification n) {
        return new NotificationResponse(
                n.getId(), n.getUserId(), n.getTrackingNumber(),
                n.getTitle(), n.getMessage(), n.getStatus(), n.getCreatedAt()
        );
    }
}
