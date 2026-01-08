package com.rentmate.modules.lease.internal.services;

import com.rentmate.modules.lease.internal.model.Lease;
import com.rentmate.modules.lease.internal.model.LeaseStatusName;
import com.rentmate.modules.lease.internal.repository.LeaseRepository;
import com.rentmate.modules.notification.api.NotificationService;
import com.rentmate.modules.notification.api.dto.CreateNotificationRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class LeaseRenewalReminderScheduler {

    private final LeaseRepository leaseRepository;
    private final NotificationService notificationService;

    /**
     * Send reminders for lease renewals (30 days before expiration)
     * Runs daily at 8 AM
     */
    @Scheduled(cron = "0 0 8 * * ?") // Every day at 8 AM
    @Transactional
    public void sendLeaseRenewalReminders() {
        log.info("Checking for leases expiring soon...");
        
        Instant now = Instant.now();
        Instant thirtyDaysFromNow = now.plus(30, ChronoUnit.DAYS);
        
        // Find active leases expiring in 30 days
        List<Lease> expiringLeases = leaseRepository.findAll().stream()
                .filter(lease -> lease.getStatus().getName() == LeaseStatusName.ACTIVE)
                .filter(lease -> {
                    Instant endDate = lease.getEndDate();
                    return endDate != null 
                        && endDate.isAfter(now) 
                        && endDate.isBefore(thirtyDaysFromNow);
                })
                .toList();

        if (expiringLeases.isEmpty()) {
            log.info("No leases expiring soon");
            return;
        }

        log.info("Found {} leases expiring soon", expiringLeases.size());

        for (Lease lease : expiringLeases) {
            try {
                long daysUntilExpiration = ChronoUnit.DAYS.between(now, lease.getEndDate());
                
                // Notify tenant
                CreateNotificationRequest tenantNotification = new CreateNotificationRequest();
                tenantNotification.setEvent("LEASE_INACTIVE");
                tenantNotification.setDescription(String.format(
                    "Lease Renewal Reminder: Your lease for property #%s expires in %d day(s) on %s. Please contact your landlord to renew.",
                    lease.getPropertyId().toString().substring(0, 8),
                    daysUntilExpiration,
                    lease.getEndDate().toString().substring(0, 10)
                ));
                notificationService.createNewNotification(tenantNotification, lease.getTenantId());
                
                // Notify landlord
                CreateNotificationRequest landlordNotification = new CreateNotificationRequest();
                landlordNotification.setEvent("LEASE_INACTIVE");
                landlordNotification.setDescription(String.format(
                    "Lease Renewal Reminder: Lease for property #%s expires in %d day(s) on %s. Tenant: %s",
                    lease.getPropertyId().toString().substring(0, 8),
                    daysUntilExpiration,
                    lease.getEndDate().toString().substring(0, 10),
                    lease.getTenantId().toString().substring(0, 8)
                ));
                notificationService.createNewNotification(landlordNotification, lease.getLandlordId());
                
                log.info("Sent lease renewal reminders for lease: {}", lease.getId());
            } catch (Exception e) {
                log.error("Error sending lease renewal reminder for lease: {}", lease.getId(), e);
            }
        }
    }
}

