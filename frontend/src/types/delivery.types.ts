// TypeScript types mirroring backend delivery DTOs and entities

export type ServiceType = 'DOMESTIC' | 'EXPRESS' | 'INTERNATIONAL';

export type DeliveryStatus =
  | 'DRAFT'
  | 'BOOKED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'DELAYED'
  | 'FAILED'
  | 'RETURNED';

export interface AddressRequest {
  contactName: string;
  phoneNumber: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface PackageRequest {
  description: string;
  weightKg: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  fragile: boolean;
}

export interface CreateDeliveryRequest {
  senderAddress: AddressRequest;
  receiverAddress: AddressRequest;
  packageDetails: PackageRequest;
  serviceType: ServiceType;
  scheduledPickupDate?: string;
  declaredValue?: number;
}

export interface DeliveryResponse {
  id: number;
  trackingNumber: string;
  customerId: number;
  customerEmail: string;
  senderAddress: AddressRequest;
  receiverAddress: AddressRequest;
  packageDetails: PackageRequest;
  serviceType: ServiceType;
  status: DeliveryStatus;
  chargeAmount: number;
  paymentReference?: string;
  scheduledPickupDate?: string;
  createdAt: string;
}

export interface DeliveryServicesResponse {
  supportedServices: string[];
  lifecycle: string[];
  exceptionStates: string[];
}

export interface DeliverySummaryResponse {
  totalDeliveries: number;
  byStatus: Record<string, number>;
}

export interface StatusUpdateRequest {
  status: DeliveryStatus;
  note?: string;
}

export interface PaymentAuthorizationRequest {
  deliveryReference: string;
  amount: number;
  customerEmail: string;
}

export interface PaymentAuthorizationResponse {
  approved: boolean;
  reference: string;
  message: string;
}
