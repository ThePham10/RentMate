package com.rentmate.modules.payment.dto;

import com.rentmate.modules.payment.internal.model.Invoice;
import com.rentmate.modules.payment.internal.model.InvoiceStatus;
import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
public class InvoiceResponse {
    private UUID id;
    private UUID leaseId;
    private Long amount;
    private Instant dueDate;
    private InvoiceStatus status;
    private Instant paidDate;
    private Instant createdAt;
    private Instant updatedAt;

    public static InvoiceResponse fromInvoice(Invoice invoice) {
        InvoiceResponse response = new InvoiceResponse();
        response.setId(invoice.getId());
        response.setLeaseId(invoice.getLeaseId());
        response.setAmount(invoice.getAmount());
        response.setDueDate(invoice.getDueDate());
        response.setStatus(invoice.getStatus());
        response.setPaidDate(invoice.getPaidDate());
        response.setCreatedAt(invoice.getCreatedAt());
        response.setUpdatedAt(invoice.getUpdatedAt());
        return response;
    }
}

