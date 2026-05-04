package com.smartcourier.notification.controller;

import com.smartcourier.notification.dto.NotificationResponse;
import com.smartcourier.notification.security.JwtUserPrincipal;
import com.smartcourier.notification.service.NotificationService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping("/my")
    public List<NotificationResponse> getMyNotifications(@AuthenticationPrincipal JwtUserPrincipal principal) {
        return notificationService.getMyNotifications(principal.userId());
    }

    @GetMapping("/my/unread")
    public List<NotificationResponse> getUnread(@AuthenticationPrincipal JwtUserPrincipal principal) {
        return notificationService.getUnreadNotifications(principal.userId());
    }

    @GetMapping("/my/unread/count")
    public long getUnreadCount(@AuthenticationPrincipal JwtUserPrincipal principal) {
        return notificationService.getUnreadCount(principal.userId());
    }

    @PostMapping("/{id}/read")
    public void markAsRead(@PathVariable Long id, @AuthenticationPrincipal JwtUserPrincipal principal) {
        notificationService.markAsRead(id, principal.userId());
    }

    @PostMapping("/read-all")
    public void markAllAsRead(@AuthenticationPrincipal JwtUserPrincipal principal) {
        notificationService.markAllAsRead(principal.userId());
    }
}
