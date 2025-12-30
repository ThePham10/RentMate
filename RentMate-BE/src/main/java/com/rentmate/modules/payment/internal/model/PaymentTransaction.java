package com.rentmate.modules.payment.internal.model;

import com.rentmate.core.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "payment_transactions")
@Getter
@Setter
@NoArgsConstructor
public class PaymentTransaction extends BaseEntity {

    @Column(name = "lease_id", nullable = false)
    private UUID leaseId;

    @Column(name = "sender_id", nullable = false)
    private UUID senderId;

    @Column(name = "receiver_id", nullable = false)
    private UUID receiverId;

    @Column(name = "amount", nullable = false)
    private Long amount;

    @Column(name = "currency", nullable = false, length = 3)
    private String currency;

    @Column(name = "invoice_url")
    private String invoiceUrl;

    @Column(name = "invoice_id")
    private UUID invoiceId;

    @Column(name = "payment_method")
    private String paymentMethod;

    public PaymentTransaction(UUID leaseId, UUID senderId, UUID receiverId, Long amount, String currency, String invoiceUrl) {
        this.leaseId = leaseId;
        this.senderId = senderId;
        this.receiverId = receiverId;
        this.amount = amount;
        this.currency = currency;
        this.invoiceUrl = invoiceUrl;
    }
}

