package com.rentmate.modules.payment.internal.services;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.modules.payment.api.InvoiceService;
import com.rentmate.modules.payment.dto.InvoiceResponse;
import com.rentmate.modules.payment.dto.PaymentReportResponse;
import com.rentmate.modules.payment.internal.model.Invoice;
import com.rentmate.modules.payment.internal.model.InvoiceStatus;
import com.rentmate.modules.payment.internal.repository.InvoiceRepository;
import com.rentmate.modules.lease.internal.repository.LeaseRepository;
import com.rentmate.modules.lease.internal.model.Lease;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class InvoiceServiceImpl implements InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final LeaseRepository leaseRepository;

    @Override
    @Transactional
    public void createRecurringInvoices(UUID leaseId, Long monthlyAmount, Instant startDate, Instant endDate) {
        log.info("Creating recurring invoices for lease: {}", leaseId);
        
        // Check if invoices already exist for this lease
        List<Invoice> existingInvoices = invoiceRepository.findByLeaseId(leaseId);
        if (!existingInvoices.isEmpty()) {
            log.warn("Invoices already exist for lease: {}. Skipping creation.", leaseId);
            return;
        }

        // Convert Instant to LocalDate for easier month calculations
        ZoneId zone = ZoneId.systemDefault();
        LocalDate startLocal = startDate.atZone(zone).toLocalDate();
        LocalDate endLocal = endDate.atZone(zone).toLocalDate();
        
        // Calculate number of months
        long monthsBetween = ChronoUnit.MONTHS.between(startLocal, endLocal);
        
        // Create invoices for each month
        // Due date is the 1st of each month
        LocalDate currentDate = startLocal.withDayOfMonth(1);
        
        for (int i = 0; i < monthsBetween; i++) {
            Instant dueDate = currentDate.atStartOfDay(zone).toInstant();
            
            Invoice invoice = new Invoice();
            invoice.setLeaseId(leaseId);
            invoice.setAmount(monthlyAmount);
            invoice.setDueDate(dueDate);
            invoice.setStatus(InvoiceStatus.UNPAID);
            
            invoiceRepository.save(invoice);
            log.info("Created invoice for lease {} with due date: {}", leaseId, dueDate);
            
            // Move to next month
            currentDate = currentDate.plusMonths(1);
        }
        
        log.info("Created {} invoices for lease: {}", monthsBetween, leaseId);
    }

    @Override
    public List<InvoiceResponse> getInvoicesByLeaseId(UUID leaseId) {
        List<Invoice> invoices = invoiceRepository.findByLeaseId(leaseId);
        return invoices.stream()
                .map(InvoiceResponse::fromInvoice)
                .collect(Collectors.toList());
    }

    @Override
    public List<InvoiceResponse> getUnpaidInvoicesByTenantId(UUID tenantId) {
        // Get all leases for this tenant
        List<Lease> tenantLeases = leaseRepository.findAllLeasesByTenantId(tenantId);
        
        // Get all unpaid invoices for these leases
        return tenantLeases.stream()
                .flatMap(lease -> invoiceRepository.findByLeaseIdAndStatus(lease.getId(), InvoiceStatus.UNPAID).stream())
                .map(InvoiceResponse::fromInvoice)
                .collect(Collectors.toList());
    }

    @Override
    public List<InvoiceResponse> getAllInvoicesByTenantId(UUID tenantId) {
        // Get all leases for this tenant
        List<Lease> tenantLeases = leaseRepository.findAllLeasesByTenantId(tenantId);
        
        // Get all invoices for these leases (including automatically created ones)
        return tenantLeases.stream()
                .flatMap(lease -> invoiceRepository.findByLeaseId(lease.getId()).stream())
                .map(InvoiceResponse::fromInvoice)
                .collect(Collectors.toList());
    }

    @Override
    public List<InvoiceResponse> getInvoicesByLandlordId(UUID landlordId) {
        // Get all leases for this landlord
        List<Lease> landlordLeases = leaseRepository.findAllLeasesByLandlordId(landlordId);
        
        // Get all invoices for these leases
        return landlordLeases.stream()
                .flatMap(lease -> invoiceRepository.findByLeaseId(lease.getId()).stream())
                .map(InvoiceResponse::fromInvoice)
                .collect(Collectors.toList());
    }

    @Override
    public InvoiceResponse getInvoiceById(UUID invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", "id", invoiceId.toString()));
        return InvoiceResponse.fromInvoice(invoice);
    }

    @Override
    @Transactional
    public InvoiceResponse markInvoiceAsPaid(UUID invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", "id", invoiceId.toString()));
        
        invoice.setStatus(InvoiceStatus.PAID);
        invoice.setPaidDate(Instant.now());
        
        Invoice savedInvoice = invoiceRepository.save(invoice);
        log.info("Marked invoice {} as PAID", invoiceId);
        
        return InvoiceResponse.fromInvoice(savedInvoice);
    }

    @Override
    @Transactional
    public void updateOverdueInvoices() {
        Instant now = Instant.now();
        List<Invoice> unpaidInvoices = invoiceRepository.findByStatus(InvoiceStatus.UNPAID);
        
        int updatedCount = 0;
        for (Invoice invoice : unpaidInvoices) {
            if (invoice.getDueDate().isBefore(now)) {
                invoice.setStatus(InvoiceStatus.OVERDUE);
                invoiceRepository.save(invoice);
                updatedCount++;
            }
        }
        
        if (updatedCount > 0) {
            log.info("Updated {} invoices to OVERDUE status", updatedCount);
        }
    }

    @Override
    public PaymentReportResponse getPaymentReportByLandlordId(UUID landlordId) {
        // Get all invoices for this landlord
        List<InvoiceResponse> allInvoices = getInvoicesByLandlordId(landlordId);
        
        PaymentReportResponse report = new PaymentReportResponse();
        
        // Calculate totals
        long totalReceived = allInvoices.stream()
                .filter(inv -> inv.getStatus() == InvoiceStatus.PAID)
                .mapToLong(InvoiceResponse::getAmount)
                .sum();
        
        long totalPending = allInvoices.stream()
                .filter(inv -> inv.getStatus() == InvoiceStatus.UNPAID)
                .mapToLong(InvoiceResponse::getAmount)
                .sum();
        
        long totalOverdue = allInvoices.stream()
                .filter(inv -> inv.getStatus() == InvoiceStatus.OVERDUE)
                .mapToLong(InvoiceResponse::getAmount)
                .sum();
        
        report.setTotalReceived(totalReceived);
        report.setTotalPending(totalPending);
        report.setTotalOverdue(totalOverdue);
        
        // Count invoices by status
        long paidCount = allInvoices.stream()
                .filter(inv -> inv.getStatus() == InvoiceStatus.PAID)
                .count();
        
        long unpaidCount = allInvoices.stream()
                .filter(inv -> inv.getStatus() == InvoiceStatus.UNPAID)
                .count();
        
        long overdueCount = allInvoices.stream()
                .filter(inv -> inv.getStatus() == InvoiceStatus.OVERDUE)
                .count();
        
        report.setPaidInvoiceCount((int) paidCount);
        report.setUnpaidInvoiceCount((int) unpaidCount);
        report.setOverdueInvoiceCount((int) overdueCount);
        report.setTotalInvoiceCount(allInvoices.size());
        
        // Recent payments (last 10 paid invoices, sorted by paid date)
        List<PaymentReportResponse.InvoiceSummary> recentPayments = allInvoices.stream()
                .filter(inv -> inv.getStatus() == InvoiceStatus.PAID && inv.getPaidDate() != null)
                .sorted((a, b) -> b.getPaidDate().compareTo(a.getPaidDate()))
                .limit(10)
                .map(this::toInvoiceSummary)
                .collect(Collectors.toList());
        
        report.setRecentPayments(recentPayments);
        
        // Upcoming payments (next 10 unpaid invoices, sorted by due date)
        Instant now = Instant.now();
        List<PaymentReportResponse.InvoiceSummary> upcomingPayments = allInvoices.stream()
                .filter(inv -> inv.getStatus() == InvoiceStatus.UNPAID && inv.getDueDate().isAfter(now))
                .sorted((a, b) -> a.getDueDate().compareTo(b.getDueDate()))
                .limit(10)
                .map(this::toInvoiceSummary)
                .collect(Collectors.toList());
        
        report.setUpcomingPayments(upcomingPayments);
        
        // Overdue payments (all overdue invoices, sorted by due date)
        List<PaymentReportResponse.InvoiceSummary> overduePayments = allInvoices.stream()
                .filter(inv -> inv.getStatus() == InvoiceStatus.OVERDUE)
                .sorted((a, b) -> a.getDueDate().compareTo(b.getDueDate()))
                .map(this::toInvoiceSummary)
                .collect(Collectors.toList());
        
        report.setOverduePayments(overduePayments);
        
        return report;
    }
    
    private PaymentReportResponse.InvoiceSummary toInvoiceSummary(InvoiceResponse invoice) {
        PaymentReportResponse.InvoiceSummary summary = new PaymentReportResponse.InvoiceSummary();
        summary.setInvoiceId(invoice.getId().toString());
        summary.setLeaseId(invoice.getLeaseId().toString());
        summary.setAmount(invoice.getAmount());
        summary.setDueDate(invoice.getDueDate() != null ? invoice.getDueDate().toString() : null);
        summary.setStatus(invoice.getStatus().name());
        summary.setPaidDate(invoice.getPaidDate() != null ? invoice.getPaidDate().toString() : null);
        return summary;
    }
}

