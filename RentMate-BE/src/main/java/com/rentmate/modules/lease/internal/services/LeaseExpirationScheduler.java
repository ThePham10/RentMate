package com.rentmate.modules.lease.internal.services;

import com.rentmate.modules.lease.api.dto.LeaseStatusChangeEvent;
import com.rentmate.modules.lease.internal.model.Lease;
import com.rentmate.modules.lease.internal.model.LeaseStatusName;
import com.rentmate.modules.lease.internal.repository.LeaseRepository;
import com.rentmate.modules.lease.internal.services.LeaseEventProducer;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class LeaseExpirationScheduler {

    private final LeaseRepository leaseRepository;
    private final LeaseEventProducer leaseEventProducer;

    /**
     * Check for expired leases every hour and update their status to INACTIVE
     * This will trigger property status change to NOT_RENTED via RabbitMQ
     */
    @Scheduled(fixedRate = 3600000) // Run every hour (3600000 milliseconds)
    @Transactional
    public void checkExpiredLeases() {
        log.info("Checking for expired leases...");
        
        Instant now = Instant.now();
        List<Lease> activeLeases = leaseRepository.findAll().stream()
                .filter(lease -> lease.getStatus().getName() == LeaseStatusName.ACTIVE)
                .filter(lease -> lease.getEndDate() != null && lease.getEndDate().isBefore(now))
                .toList();

        if (activeLeases.isEmpty()) {
            log.info("No expired leases found");
            return;
        }

        log.info("Found {} expired lease(s)", activeLeases.size());

        for (Lease lease : activeLeases) {
            try {
                // Publish event to change lease status to INACTIVE
                // This will trigger property status change to NOT_RENTED
                LeaseStatusChangeEvent event = new LeaseStatusChangeEvent(
                        lease.getId(),
                        "INACTIVE",
                        lease.getPropertyId()
                );
                leaseEventProducer.publishLeaseStatusChange(event);
                log.info("Published expiration event for lease: leaseId={}, propertyId={}", 
                        lease.getId(), lease.getPropertyId());
            } catch (Exception e) {
                log.error("Error processing expired lease: leaseId={}", lease.getId(), e);
            }
        }
    }
}

