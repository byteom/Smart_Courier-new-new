// Admin API functions — dashboard, deliveries, users, hubs, reports

import { apiClient } from './client';
import type {
  DashboardResponse,
  DeliveryAdminResponse,
  DeliveryStatusUpdateRequest,
  HubRequest,
  HubResponse,
  ReportResponse,
} from '../types/admin.types';
import type { UserSummaryResponse } from '../types/auth.types';

export const adminApi = {
  getDashboard: (): Promise<DashboardResponse> =>
    apiClient.get('/admin/dashboard').then((res) => res.data),

  getDeliveries: (): Promise<DeliveryAdminResponse[]> =>
    apiClient.get('/admin/deliveries').then((res) => res.data),

  resolveDelivery: (id: number, data: DeliveryStatusUpdateRequest): Promise<DeliveryAdminResponse> =>
    apiClient.put(`/admin/deliveries/${id}/resolve`, data).then((res) => res.data),

  getReports: (): Promise<ReportResponse> =>
    apiClient.get('/admin/reports').then((res) => res.data),

  getUsers: (): Promise<UserSummaryResponse[]> =>
    apiClient.get('/admin/users').then((res) => res.data),

  getHubs: (): Promise<HubResponse[]> =>
    apiClient.get('/admin/hubs').then((res) => res.data),

  createHub: (data: HubRequest): Promise<HubResponse> =>
    apiClient.post('/admin/hubs', data).then((res) => res.data),
};
