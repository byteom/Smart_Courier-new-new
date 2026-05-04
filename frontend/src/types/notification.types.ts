// TypeScript types for notification-service DTOs

export type NotificationStatus = 'UNREAD' | 'READ';

export interface NotificationResponse {
  id: number;
  userId: number;
  trackingNumber?: string;
  title: string;
  message: string;
  status: NotificationStatus;
  createdAt: string;
}
