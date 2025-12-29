package com.rentmate.modules.payment.internal.model;

import com.rentmate.core.common.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "invoices")
@Getter
@Setter
@NoArgsConstructor
public class Invoice extends BaseEntity {

    @Column(name = "lease_id", nullable = false)
    private UUID leaseId;

    @Column(name = "amount", nullable = false)
    private Long amount;

    @Column(name = "due_date", nullable = false)
    private Instant dueDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private InvoiceStatus status;

    @Column(name = "paid_date")
    private Instant paidDate;

    public Invoice(UUID leaseId, Long amount, Instant dueDate, InvoiceStatus status) {
        this.leaseId = leaseId;
        this.amount = amount;
        this.dueDate = dueDate;
        this.status = status;
    }
}

