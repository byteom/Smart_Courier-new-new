package com.smartcourier.support.service;

import com.smartcourier.support.dto.*;
import com.smartcourier.support.entity.*;
import com.smartcourier.support.repository.TicketCommentRepository;
import com.smartcourier.support.repository.TicketRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final TicketCommentRepository commentRepository;

    public TicketService(TicketRepository ticketRepository, TicketCommentRepository commentRepository) {
        this.ticketRepository = ticketRepository;
        this.commentRepository = commentRepository;
    }

    @Transactional
    public TicketResponse createTicket(Long customerId, String customerEmail, TicketRequest request) {
        Ticket ticket = new Ticket();
        ticket.setTrackingNumber(request.trackingNumber());
        ticket.setCustomerId(customerId);
        ticket.setCustomerEmail(customerEmail);
        ticket.setSubject(request.subject());
        ticket.setDescription(request.description());
        ticket.setPriority(request.priority());
        ticket.setStatus(TicketStatus.OPEN);
        Ticket saved = ticketRepository.save(ticket);
        return toResponse(saved);
    }

    public List<TicketResponse> getMyTickets(Long customerId) {
        return ticketRepository.findByCustomerIdOrderByUpdatedAtDesc(customerId).stream()
                .map(this::toResponse).toList();
    }

    public List<TicketResponse> getAllTickets() {
        return ticketRepository.findAllByOrderByUpdatedAtDesc().stream()
                .map(this::toResponse).toList();
    }

    public TicketResponse getTicket(Long id, Long customerId, boolean isAdmin) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Ticket not found"));
        if (!isAdmin && !ticket.getCustomerId().equals(customerId)) {
            throw new IllegalArgumentException("Access denied");
        }
        return toResponse(ticket);
    }

    @Transactional
    public TicketResponse updateStatus(Long id, TicketStatus status) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Ticket not found"));
        ticket.setStatus(status);
        return toResponse(ticketRepository.save(ticket));
    }

    @Transactional
    public CommentResponse addComment(Long ticketId, Long authorId, String authorName, CommentRequest request) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new IllegalArgumentException("Ticket not found"));
        TicketComment comment = new TicketComment();
        comment.setTicketId(ticketId);
        comment.setAuthorId(authorId);
        comment.setAuthorName(authorName);
        comment.setMessage(request.message());
        commentRepository.save(comment);
        ticket.setUpdatedAt(java.time.Instant.now());
        ticketRepository.save(ticket);
        return toCommentResponse(comment);
    }

    public List<CommentResponse> getComments(Long ticketId) {
        return commentRepository.findByTicketIdOrderByCreatedAtAsc(ticketId).stream()
                .map(this::toCommentResponse).toList();
    }

    private TicketResponse toResponse(Ticket ticket) {
        List<CommentResponse> comments = commentRepository.findByTicketIdOrderByCreatedAtAsc(ticket.getId()).stream()
                .map(this::toCommentResponse).toList();
        return new TicketResponse(
                ticket.getId(), ticket.getTrackingNumber(), ticket.getCustomerId(),
                ticket.getCustomerEmail(), ticket.getSubject(), ticket.getDescription(),
                ticket.getStatus(), ticket.getPriority(),
                ticket.getCreatedAt(), ticket.getUpdatedAt(), comments
        );
    }

    private CommentResponse toCommentResponse(TicketComment c) {
        return new CommentResponse(c.getId(), c.getTicketId(), c.getAuthorId(), c.getAuthorName(), c.getMessage(), c.getCreatedAt());
    }
}
