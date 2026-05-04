import { STATUS_COLORS, STATUS_LABELS } from '../constants/statusColors';
import type { DeliveryStatus } from '../types/delivery.types';

export function getStatusColor(status: DeliveryStatus) {
  return STATUS_COLORS[status] ?? { bg: '#f5f5f5', text: '#737373', dot: '#a3a3a3' };
}

export function getStatusLabel(status: DeliveryStatus) {
  return STATUS_LABELS[status] ?? status;
}