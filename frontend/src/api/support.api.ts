// Support ticket API functions

import { apiClient } from './client';
import type {
  CommentRequest,
  CommentResponse,
  TicketRequest,
  TicketResponse,
  TicketStatus,
} from '../types/support.types';

export const supportApi = {
  createTicket: (data: TicketRequest): Promise<TicketResponse> =>
    apiClient.post('/support/tickets', data).then((res) => res.data),

  getMyTickets: (): Promise<TicketResponse[]> =>
    apiClient.get('/support/tickets/my').then((res) => res.data),

  getAllTickets: (): Promise<TicketResponse[]> =>
    apiClient.get('/support/tickets').then((res) => res.data),

  getTicketById: (id: number): Promise<TicketResponse> =>
    apiClient.get(`/support/tickets/${id}`).then((res) => res.data),

  updateTicketStatus: (id: number, status: TicketStatus): Promise<TicketResponse> =>
    apiClient.put(`/support/tickets/${id}/status?status=${status}`).then((res) => res.data),

  addComment: (ticketId: number, data: CommentRequest): Promise<CommentResponse> =>
    apiClient.post(`/support/tickets/${ticketId}/comments`, data).then((res) => res.data),

  getComments: (ticketId: number): Promise<CommentResponse[]> =>
    apiClient.get(`/support/tickets/${ticketId}/comments`).then((res) => res.data),
};
