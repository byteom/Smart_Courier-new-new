// Delivery API functions — booking, listing, status updates

import { apiClient } from './client';
import type {
  CreateDeliveryRequest,
  DeliveryResponse,
  DeliveryServicesResponse,
  DeliverySummaryResponse,
  StatusUpdateRequest,
} from '../types/delivery.types';

export const deliveryApi = {
  getServices: (): Promise<DeliveryServicesResponse> =>
    apiClient.get('/services').then((res) => res.data),

  createDelivery: (data: CreateDeliveryRequest): Promise<DeliveryResponse> =>
    apiClient.post('/deliveries', data).then((res) => res.data),

  getMyDeliveries: (): Promise<DeliveryResponse[]> =>
    apiClient.get('/deliveries/my').then((res) => res.data),

  getDeliveryById: (id: number): Promise<DeliveryResponse> =>
    apiClient.get(`/deliveries/${id}`).then((res) => res.data),

  updateStatus: (id: number, data: StatusUpdateRequest): Promise<DeliveryResponse> =>
    apiClient.put(`/deliveries/${id}/status`, data).then((res) => res.data),

  getAllDeliveriesAdmin: (): Promise<DeliveryResponse[]> =>
    apiClient.get('/deliveries/internal/admin/all').then((res) => res.data),

  getSummary: (): Promise<DeliverySummaryResponse> =>
    apiClient.get('/deliveries/internal/summary').then((res) => res.data),
};
