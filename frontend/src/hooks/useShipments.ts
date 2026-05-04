// Custom hook for shipment/delivery data using React Query

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { deliveryApi } from '../api/delivery.api';
import type { CreateDeliveryRequest, StatusUpdateRequest } from '../types/delivery.types';

export function useShipments() {
  return useQuery({
    queryKey: ['shipments', 'my'],
    queryFn: () => deliveryApi.getMyDeliveries(),
  });
}

export function useShipment(id: number | null) {
  return useQuery({
    queryKey: ['shipments', id],
    queryFn: () => deliveryApi.getDeliveryById(id!),
    enabled: !!id,
  });
}

export function useCreateShipment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateDeliveryRequest) => deliveryApi.createDelivery(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
      toast.success('Shipment created successfully!');
    },
    onError: () => {
      toast.error('Failed to create shipment.');
    },
  });
}

export function useUpdateShipmentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: StatusUpdateRequest }) =>
      deliveryApi.updateStatus(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
      toast.success('Status updated successfully!');
    },
    onError: () => {
      toast.error('Failed to update status.');
    },
  });
}

export function useAllDeliveries() {
  return useQuery({
    queryKey: ['shipments', 'all'],
    queryFn: () => deliveryApi.getAllDeliveriesAdmin(),
  });
}

export function useDeliverySummary() {
  return useQuery({
    queryKey: ['shipments', 'summary'],
    queryFn: () => deliveryApi.getSummary(),
  });
}
