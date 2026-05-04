// TypeScript types mirroring backend admin DTOs and entities

export interface TrackingEventSummary {
  trackingNumber: string;
  status: string;
  location?: string;
  note?: string;
  eventTime: string;
}

export interface DashboardResponse {
  totalDeliveries: number;
  deliveryStatusCounts: Record<string, number>;
  totalHubs: number;
  totalUsers: number;
  recentTrackingEvents: TrackingEventSummary[];
}

export interface DeliveryAdminResponse {
  id: number;
  trackingNumber: string;
  customerId: number;
  customerEmail: string;
  serviceType: string;
  status: string;
  chargeAmount: number;
  paymentReference?: string;
}

export interface DeliveryStatusUpdateRequest {
  status: string;
  note?: string;
}

export interface HubRequest {
  hubCode: string;
  city: string;
  state: string;
  country: string;
  managerName: string;
}

export interface HubResponse {
  id: number;
  hubCode: string;
  city: string;
  state: string;
  country: string;
  managerName: string;
}

export interface ReportResponse {
  title: string;
  totalDeliveries: number;
  deliveredCount: number;
  delayedCount: number;
  totalRevenue: number;
  generatedAt: string;
}
