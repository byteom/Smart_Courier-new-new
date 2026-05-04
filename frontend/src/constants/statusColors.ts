import type { DeliveryStatus } from '../types/delivery.types';

export const STATUS_COLORS: Record<DeliveryStatus, { bg: string; text: string; dot: string }> = {
  DRAFT: { bg: '#f5f5f5', text: '#737373', dot: '#a3a3a3' },
  BOOKED: { bg: '#ede9fe', text: '#6d28d9', dot: '#7c3aed' },
  PICKED_UP: { bg: '#ede9fe', text: '#6d28d9', dot: '#7c3aed' },
  IN_TRANSIT: { bg: '#fef3c7', text: '#92400e', dot: '#d97706' },
  OUT_FOR_DELIVERY: { bg: '#fce7f3', text: '#9d174d', dot: '#db2777' },
  DELIVERED: { bg: '#dcfce7', text: '#166534', dot: '#22c55e' },
  DELAYED: { bg: '#ffedd5', text: '#9a3412', dot: '#ea580c' },
  FAILED: { bg: '#fee2e2', text: '#991b1b', dot: '#dc2626' },
  RETURNED: { bg: '#fee2e2', text: '#991b1b', dot: '#dc2626' },
};

export const STATUS_LABELS: Record<DeliveryStatus, string> = {
  DRAFT: 'Draft',
  BOOKED: 'Order Placed',
  PICKED_UP: 'Picked Up',
  IN_TRANSIT: 'In Transit',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  DELAYED: 'Delayed',
  FAILED: 'Failed',
  RETURNED: 'Returned',
};