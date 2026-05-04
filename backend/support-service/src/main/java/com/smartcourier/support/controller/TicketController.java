package com.smartcourier.support.controller;

import com.smartcourier.support.dto.*;
import com.smartcourier.support.entity.TicketStatus;
import com.smartcourier.support.security.JwtUserPrincipal;
import com.smartcourier.support.service.TicketService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/support")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @PostMapping("/tickets")
    @ResponseStatus(HttpStatus.CREATED)
    public TicketResponse createTicket(@Valid @RequestBody TicketRequest request,
                                        @AuthenticationPrincipal JwtUserPrincipal principal) {
        return ticketService.createTicket(principal.userId(), principal.email(), request);
    }

    @GetMapping("/tickets/my")
    public List<TicketResponse> getMyTickets(@AuthenticationPrincipal JwtUserPrincipal principal) {
        return ticketService.getMyTickets(principal.userId());
    }

    @GetMapping("/tickets/{id}")
    public TicketResponse getTicket(@PathVariable Long id, @AuthenticationPrincipal JwtUserPrincipal principal) {
        return ticketService.getTicket(id, principal.userId(), principal.roles().contains("ROLE_ADMIN"));
    }

    @GetMapping("/tickets")
    @PreAuthorize("hasRole('ADMIN')")
    public List<TicketResponse> getAllTickets() {
        return ticketService.getAllTickets();
    }

    @PutMapping("/tickets/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public TicketResponse updateStatus(@PathVariable Long id, @RequestParam TicketStatus status) {
        return ticketService.updateStatus(id, status);
    }

    @PostMapping("/tickets/{id}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public CommentResponse addComment(@PathVariable Long id,
                                       @Valid @RequestBody CommentRequest request,
                                       @AuthenticationPrincipal JwtUserPrincipal principal) {
        return ticketService.addComment(id, principal.userId(), principal.email(), request);
    }

    @GetMapping("/tickets/{id}/comments")
    public List<CommentResponse> getComments(@PathVariable Long id, @AuthenticationPrincipal JwtUserPrincipal principal) {
        ticketService.getTicket(id, principal.userId(), principal.roles().contains("ROLE_ADMIN"));
        return ticketService.getComments(id);
    }
}
