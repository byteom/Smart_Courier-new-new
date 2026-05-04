// Custom hook for admin dashboard data

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { adminApi } from '../api/admin.api';
import type { DeliveryStatusUpdateRequest, HubRequest } from '../types/admin.types';

export function useAdminDashboard() {
  return useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => adminApi.getDashboard(),
  });
}

export function useAdminDeliveries() {
  return useQuery({
    queryKey: ['admin', 'deliveries'],
    queryFn: () => adminApi.getDeliveries(),
  });
}

export function useResolveDelivery() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: DeliveryStatusUpdateRequest }) =>
      adminApi.resolveDelivery(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      toast.success('Delivery resolved successfully.');
    },
    onError: () => {
      toast.error('Failed to resolve delivery.');
    },
  });
}

export function useAdminReports() {
  return useQuery({
    queryKey: ['admin', 'reports'],
    queryFn: () => adminApi.getReports(),
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => adminApi.getUsers(),
  });
}

export function useAdminHubs() {
  return useQuery({
    queryKey: ['admin', 'hubs'],
    queryFn: () => adminApi.getHubs(),
  });
}

export function useCreateHub() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: HubRequest) => adminApi.createHub(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'hubs'] });
      toast.success('Hub created successfully.');
    },
    onError: () => {
      toast.error('Failed to create hub.');
    },
  });
}
