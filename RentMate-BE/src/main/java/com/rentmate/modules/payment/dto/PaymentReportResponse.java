package com.rentmate.modules.payment.dto;

import lombok.Data;

import java.util.List;

@Data
public class PaymentReportResponse {
    private Long totalReceived; // Total amount received (PAID invoices)
    private Long totalPending; // Total amount pending (UNPAID invoices)
    private Long totalOverdue; // Total amount overdue (OVERDUE invoices)
    private Integer paidInvoiceCount;
    private Integer unpaidInvoiceCount;
    private Integer overdueInvoiceCount;
    private Integer totalInvoiceCount;
    private List<InvoiceSummary> recentPayments; // Recent paid invoices
    private List<InvoiceSummary> upcomingPayments; // Upcoming due dates
    private List<InvoiceSummary> overduePayments; // Overdue invoices

    @Data
    public static class InvoiceSummary {
        private String invoiceId;
        private String leaseId;
        private Long amount;
        private String dueDate;
        private String status;
        private String paidDate;
    }
}

