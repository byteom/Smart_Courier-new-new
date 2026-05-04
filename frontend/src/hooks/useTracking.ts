// Custom hook for tracking timeline and related operations

import { useQuery } from '@tanstack/react-query';
import { trackingApi } from '../api/tracking.api';

export function useTracking(trackingNumber: string | undefined) {
  return useQuery({
    queryKey: ['tracking', trackingNumber],
    queryFn: () => trackingApi.getTimeline(trackingNumber!),
    enabled: !!trackingNumber,
  });
}

export function useDeliveryProof(deliveryId: number | null) {
  return useQuery({
    queryKey: ['proof', deliveryId],
    queryFn: () => trackingApi.getProof(deliveryId!),
    enabled: !!deliveryId,
  });
}

export function useRecentEvents() {
  return useQuery({
    queryKey: ['tracking', 'recent'],
    queryFn: () => trackingApi.getRecentEvents(),
  });
}
