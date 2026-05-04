// TypeScript types for support-service DTOs

export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface TicketRequest {
  trackingNumber: string;
  subject: string;
  description: string;
  priority: TicketPriority;
}

export interface TicketResponse {
  id: number;
  trackingNumber: string;
  customerId: number;
  customerEmail: string;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
  updatedAt: string;
  comments: CommentResponse[];
}

export interface CommentRequest {
  message: string;
}

export interface CommentResponse {
  id: number;
  ticketId: number;
  authorId: number;
  authorName: string;
  message: string;
  createdAt: string;
}
