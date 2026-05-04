// TypeScript types mirroring backend tracking DTOs and entities

export interface TrackingEventResponse {
  trackingNumber: string;
  status: string;
  location?: string;
  note?: string;
  eventTime: string;
}

export interface TrackingTimelineResponse {
  trackingNumber: string;
  events: TrackingEventResponse[];
}

export interface DocumentUploadRequest {
  deliveryId: number;
  trackingNumber: string;
  documentType: string;
  fileName: string;
  contentType: string;
  storageUrl: string;
}

export interface DocumentRecord {
  id: number;
  deliveryId: number;
  trackingNumber: string;
  documentType: string;
  fileName: string;
  contentType: string;
  storageUrl: string;
  uploadedAt: string;
}

export interface DeliveryProofResponse {
  deliveryId: number;
  recipientName?: string;
  proofImageUrl?: string;
  note?: string;
  deliveredAt?: string;
}
