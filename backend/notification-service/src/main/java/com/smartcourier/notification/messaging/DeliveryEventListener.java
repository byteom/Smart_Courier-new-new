package com.smartcourier.notification.messaging;

import com.smartcourier.notification.entity.Notification;
import com.smartcourier.notification.service.NotificationService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class DeliveryEventListener {

    private final NotificationService notificationService;

    public DeliveryEventListener(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @RabbitListener(queues = "smartcourier.delivery.lifecycle")
    public void onDeliveryEvent(DeliveryLifecycleEvent event) {
        String title = "Shipment Update";
        String message = "Your shipment " + event.trackingNumber() + " is now " + event.status() + ".";
        if (event.note() != null && !event.note().isBlank()) {
            message += " Note: " + event.note();
        }
        notificationService.createNotification(event.customerId(), event.trackingNumber(), title, message);
    }
}
