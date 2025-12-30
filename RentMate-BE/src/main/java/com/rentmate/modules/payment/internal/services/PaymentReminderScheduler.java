package com.rentmate.modules.payment.internal.services;

import com.rentmate.modules.lease.api.LeaseService;
import com.rentmate.modules.lease.dto.LeasePaymentInfoDTO;
import com.rentmate.modules.notification.api.NotificationService;
import com.rentmate.modules.notification.api.dto.CreateNotificationRequest;
import com.rentmate.modules.payment.api.InvoiceService;
import com.rentmate.modules.payment.internal.model.Invoice;
import com.rentmate.modules.payment.internal.model.InvoiceStatus;
import com.rentmate.modules.payment.internal.repository.InvoiceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentReminderScheduler {

    private final InvoiceRepository invoiceRepository;
    private final InvoiceService invoiceService;
    private final NotificationService notificationService;
    private final LeaseService leaseService;

    /**
     * Send reminders for upcoming payment due dates (3 days before due date)
     * Runs daily at 9 AM
     */
    @Scheduled(cron = "0 0 9 * * ?") // Every day at 9 AM
    @Transactional
    public void sendPaymentDueDateReminders() {
        log.info("Checking for upcoming payment due dates...");
        
        Instant now = Instant.now();
        Instant threeDaysFromNow = now.plus(3, ChronoUnit.DAYS);
        
        // Find unpaid invoices due in 3 days
        List<Invoice> upcomingInvoices = 
            invoiceRepository.findByStatus(InvoiceStatus.UNPAID).stream()
                .filter(invoice -> {
                    Instant dueDate = invoice.getDueDate();
                    return dueDate.isAfter(now) && dueDate.isBefore(threeDaysFromNow);
                })
                .toList();

        if (upcomingInvoices.isEmpty()) {
            log.info("No upcoming payments to remind about");
            return;
        }

        log.info("Found {} upcoming payments to remind about", upcomingInvoices.size());

        for (Invoice invoice : upcomingInvoices) {
            try {
                // Get tenant ID from lease
                LeasePaymentInfoDTO leaseInfo = leaseService.getLeaseInfoForPayment(invoice.getLeaseId())
                    .orElse(null);

                if (leaseInfo == null) {
                    log.warn("Could not find lease for invoice: {}", invoice.getId());
                    continue;
                }

                UUID tenantId = leaseInfo.getTenantId();

                // Send reminder to tenant
                CreateNotificationRequest notificationReq = new CreateNotificationRequest();
                notificationReq.setEvent("PAYMENT_DUE_DATE");
                notificationReq.setDescription(String.format(
                    "Reminder: Payment of %s VND is due on %s for lease #%s",
                    invoice.getAmount(),
                    invoice.getDueDate().toString().substring(0, 10),
                    invoice.getLeaseId().toString().substring(0, 8)
                ));
                notificationService.createNewNotification(notificationReq, tenantId);
                
                log.info("Sent payment reminder to tenant: {} for invoice: {}", tenantId, invoice.getId());
            } catch (Exception e) {
                log.error("Error sending payment reminder for invoice: {}", invoice.getId(), e);
            }
        }
    }

    /**
     * Send notifications for overdue payments
     * Runs daily at 10 AM (after updating overdue status)
     */
    @Scheduled(cron = "0 10 10 * * ?") // Every day at 10:10 AM (after overdue update at 2 AM)
    @Transactional
    public void sendOverduePaymentNotifications() {
        log.info("Checking for overdue payments...");
        
        // Update overdue invoices first
        invoiceService.updateOverdueInvoices();
        
        Instant now = Instant.now();
        
        // Find overdue invoices
        List<Invoice> overdueInvoices = 
            invoiceRepository.findByStatus(InvoiceStatus.OVERDUE);

        if (overdueInvoices.isEmpty()) {
            log.info("No overdue payments to notify about");
            return;
        }

        log.info("Found {} overdue payments to notify about", overdueInvoices.size());

        for (Invoice invoice : overdueInvoices) {
            try {
                // Get lease info
                var leaseInfoOpt = leaseService.getLeaseInfoForPayment(invoice.getLeaseId());
                if (leaseInfoOpt.isEmpty()) {
                    log.warn("Could not find lease for invoice: {}", invoice.getId());
                    continue;
                }
                
                var leaseInfo = leaseInfoOpt.get();
                UUID tenantId = leaseInfo.getTenantId();
                UUID landlordId = leaseInfo.getLandlordId();
                
                long daysOverdue = ChronoUnit.DAYS.between(invoice.getDueDate(), now);

                // Notify tenant
                CreateNotificationRequest tenantNotification = new CreateNotificationRequest();
                tenantNotification.setEvent("PAYMENT_OVERDUE");
                tenantNotification.setDescription(String.format(
                    "Overdue Payment: %s VND is %d day(s) overdue. Please make payment as soon as possible.",
                    invoice.getAmount(),
                    daysOverdue
                ));
                notificationService.createNewNotification(tenantNotification, tenantId);
                
                // Notify landlord
                CreateNotificationRequest landlordNotification = new CreateNotificationRequest();
                landlordNotification.setEvent("PAYMENT_OVERDUE");
                landlordNotification.setDescription(String.format(
                    "Overdue Payment Alert: Tenant has an overdue payment of %s VND (%d day(s) overdue) for lease #%s",
                    invoice.getAmount(),
                    daysOverdue,
                    invoice.getLeaseId().toString().substring(0, 8)
                ));
                notificationService.createNewNotification(landlordNotification, landlordId);
                
                log.info("Sent overdue payment notifications for invoice: {}", invoice.getId());
            } catch (Exception e) {
                log.error("Error sending overdue payment notification for invoice: {}", invoice.getId(), e);
            }
        }
    }
}

