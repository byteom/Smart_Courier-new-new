// Custom hooks for support tickets

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { supportApi } from '../api/support.api';
import type { CommentRequest, TicketRequest, TicketStatus } from '../types/support.types';

export function useMyTickets() {
  return useQuery({
    queryKey: ['tickets', 'my'],
    queryFn: () => supportApi.getMyTickets(),
  });
}

export function useAllTickets() {
  return useQuery({
    queryKey: ['tickets', 'all'],
    queryFn: () => supportApi.getAllTickets(),
  });
}

export function useTicket(id: number | null) {
  return useQuery({
    queryKey: ['tickets', id],
    queryFn: () => supportApi.getTicketById(id!),
    enabled: !!id,
  });
}

export function useCreateTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: TicketRequest) => supportApi.createTicket(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
      toast.success('Ticket created successfully');
    },
    onError: () => toast.error('Failed to create ticket'),
  });
}

export function useUpdateTicketStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: TicketStatus }) =>
      supportApi.updateTicketStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
      toast.success('Ticket status updated');
    },
  });
}

export function useAddComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ ticketId, data }: { ticketId: number; data: CommentRequest }) =>
      supportApi.addComment(ticketId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
  });
}
