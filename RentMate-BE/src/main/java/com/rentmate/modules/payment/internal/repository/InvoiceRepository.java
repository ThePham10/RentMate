package com.rentmate.modules.payment.internal.repository;

import com.rentmate.modules.payment.internal.model.Invoice;
import com.rentmate.modules.payment.internal.model.InvoiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public interface InvoiceRepository extends JpaRepository<Invoice, UUID> {
    List<Invoice> findByLeaseId(UUID leaseId);
    
    List<Invoice> findByLeaseIdAndStatus(UUID leaseId, InvoiceStatus status);
    
    List<Invoice> findByStatus(InvoiceStatus status);
    
    List<Invoice> findByDueDateBeforeAndStatus(Instant date, InvoiceStatus status);
}

