// Tracking API functions — timeline, proof, documents

import { apiClient } from './client';
import type {
  DeliveryProofResponse,
  DocumentRecord,
  DocumentUploadRequest,
  TrackingEventResponse,
  TrackingTimelineResponse,
} from '../types/tracking.types';

export const trackingApi = {
  uploadDocument: (data: DocumentUploadRequest): Promise<DocumentRecord> =>
    apiClient.post('/tracking/documents/upload', data).then((res) => res.data),

  getTimeline: (trackingNumber: string): Promise<TrackingTimelineResponse> =>
    apiClient.get(`/tracking/${trackingNumber}`).then((res) => res.data),

  getProof: (deliveryId: number): Promise<DeliveryProofResponse> =>
    apiClient.get(`/tracking/${deliveryId}/proof`).then((res) => res.data),

  getRecentEvents: (): Promise<TrackingEventResponse[]> =>
    apiClient.get('/tracking/internal/recent').then((res) => res.data),
};
