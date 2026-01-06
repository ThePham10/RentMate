package com.rentmate.modules.payment.api;

import com.rentmate.modules.payment.dto.InvoiceResponse;
import com.rentmate.modules.payment.dto.PaymentReportResponse;

import java.util.List;
import java.util.UUID;

public interface InvoiceService {
    /**
     * Create recurring invoices for a lease when it becomes ACTIVE
     * @param leaseId The lease ID
     * @param monthlyAmount Monthly rent amount
     * @param startDate Lease start date
     * @param endDate Lease end date
     */
    void createRecurringInvoices(UUID leaseId, Long monthlyAmount, java.time.Instant startDate, java.time.Instant endDate);
    
    /**
     * Get all invoices for a lease
     */
    List<InvoiceResponse> getInvoicesByLeaseId(UUID leaseId);
    
    /**
     * Get unpaid invoices for a tenant (across all their leases)
     */
    List<InvoiceResponse> getUnpaidInvoicesByTenantId(UUID tenantId);
    
    /**
     * Get all invoices for a tenant (across all their active leases)
     * This includes invoices that were automatically created when leases became ACTIVE
     */
    List<InvoiceResponse> getAllInvoicesByTenantId(UUID tenantId);
    
    /**
     * Get invoices for a landlord (across all their properties/leases)
     */
    List<InvoiceResponse> getInvoicesByLandlordId(UUID landlordId);
    
    /**
     * Get a specific invoice by ID
     */
    InvoiceResponse getInvoiceById(UUID invoiceId);
    
    /**
     * Mark an invoice as paid (called when payment is made)
     */
    InvoiceResponse markInvoiceAsPaid(UUID invoiceId);
    
    /**
     * Update overdue invoices (called by scheduler)
     */
    void updateOverdueInvoices();
    
    /**
     * Generate payment report for a landlord (statistics and summaries)
     */
    PaymentReportResponse getPaymentReportByLandlordId(UUID landlordId);
}

