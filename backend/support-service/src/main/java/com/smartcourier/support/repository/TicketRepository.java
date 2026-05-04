package com.smartcourier.support.repository;

import com.smartcourier.support.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {
    List<Ticket> findByCustomerIdOrderByUpdatedAtDesc(Long customerId);
    List<Ticket> findByTrackingNumberContainingIgnoreCaseOrderByUpdatedAtDesc(String trackingNumber);
    List<Ticket> findAllByOrderByUpdatedAtDesc();
}
