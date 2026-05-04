// Notification API functions

import { apiClient } from './client';
import type { NotificationResponse } from '../types/notification.types';

export const notificationApi = {
  getMyNotifications: (): Promise<NotificationResponse[]> =>
    apiClient.get('/notifications/my').then((res) => res.data),

  getUnreadNotifications: (): Promise<NotificationResponse[]> =>
    apiClient.get('/notifications/my/unread').then((res) => res.data),

  getUnreadCount: (): Promise<number> =>
    apiClient.get('/notifications/my/unread/count').then((res) => res.data),

  markAsRead: (id: number): Promise<void> =>
    apiClient.post(`/notifications/${id}/read`).then((res) => res.data),

  markAllAsRead: (): Promise<void> =>
    apiClient.post('/notifications/read-all').then((res) => res.data),
};
