package com.rentmate.modules.payment.internal.services;

import com.rentmate.modules.payment.api.InvoiceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class InvoiceScheduler {

    private final InvoiceService invoiceService;

    /**
     * Check for overdue invoices daily and update their status to OVERDUE
     * Runs every day at 2 AM
     */
    @Scheduled(cron = "0 0 2 * * ?") // Every day at 2 AM
    @Transactional
    public void checkOverdueInvoices() {
        log.info("Checking for overdue invoices...");
        try {
            invoiceService.updateOverdueInvoices();
            log.info("Completed checking for overdue invoices");
        } catch (Exception e) {
            log.error("Error checking for overdue invoices: ", e);
        }
    }
}

