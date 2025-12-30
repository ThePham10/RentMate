package com.rentmate.modules.lease.internal.consumer;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.modules.lease.api.dto.LeaseStatusChangeEvent;
import com.rentmate.modules.lease.internal.config.LeaseRabbitMQConfig;
import com.rentmate.modules.lease.internal.model.Lease;
import com.rentmate.modules.lease.internal.model.LeaseStatus;
import com.rentmate.modules.lease.internal.model.LeaseStatusName;
import com.rentmate.modules.lease.internal.repository.LeaseRepository;
import com.rentmate.modules.lease.internal.repository.LeaseStatusRepository;
import com.rentmate.modules.payment.api.InvoiceService;
import com.rentmate.modules.property.api.PropertyService;
import com.rentmate.modules.property.api.dto.PropertyStatusChangeEvent;
import com.rentmate.modules.property.internal.services.PropertyEventProducer;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class LeaseStatusConsumer {

    private final LeaseRepository leaseRepository;
    private final LeaseStatusRepository leaseStatusRepository;
    private final PropertyEventProducer propertyEventProducer;
    private final InvoiceService invoiceService;
    private final PropertyService propertyService;

    @RabbitListener(queues = LeaseRabbitMQConfig.QUEUE_LEASE_STATUS, 
                    containerFactory = "leaseListenerContainerFactory")
    @Transactional
    public void handleLeaseStatusChange(LeaseStatusChangeEvent event) {
        log.info("Received lease status change event: leaseId={}, newStatus={}", 
                event.getLeaseId(), event.getNewStatus());

        try {
            Lease lease = leaseRepository.findById(event.getLeaseId())
                    .orElseThrow(() -> new ResourceNotFoundException("Lease", "id", event.getLeaseId().toString()));

            LeaseStatusName statusName = LeaseStatusName.valueOf(event.getNewStatus());
            LeaseStatus newStatus = leaseStatusRepository.findByName(statusName)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Lease Status", "name", statusName.name()));

            lease.setStatus(newStatus);
            leaseRepository.save(lease);

            log.info("Updated lease status: leaseId={}, newStatus={}", event.getLeaseId(), event.getNewStatus());

            // If status is ACTIVE, trigger property status change to RENTED and create invoices
            if (statusName == LeaseStatusName.ACTIVE) {
                PropertyStatusChangeEvent propertyEvent = new PropertyStatusChangeEvent(
                        lease.getPropertyId(),
                        "RENTED"
                );
                propertyEventProducer.publishPropertyStatusChange(propertyEvent);
                log.info("Published property status change event: propertyId={}, newStatus=RENTED", 
                        lease.getPropertyId());
                
                // Create recurring invoices for this lease
                try {
                    Long monthlyAmount = propertyService.getPropertyPriceById(lease.getPropertyId());
                    invoiceService.createRecurringInvoices(
                            lease.getId(),
                            monthlyAmount,
                            lease.getStartDate(),
                            lease.getEndDate()
                    );
                    log.info("Created recurring invoices for lease: {}", lease.getId());
                } catch (Exception e) {
                    log.error("Error creating recurring invoices for lease: {}", lease.getId(), e);
                    // Don't throw - invoice creation failure shouldn't block lease activation
                }
            }
            // If status is INACTIVE, trigger property status change to NOT_RENTED
            else if (statusName == LeaseStatusName.INACTIVE) {
                PropertyStatusChangeEvent propertyEvent = new PropertyStatusChangeEvent(
                        lease.getPropertyId(),
                        "NOT_RENTED"
                );
                propertyEventProducer.publishPropertyStatusChange(propertyEvent);
                log.info("Published property status change event: propertyId={}, newStatus=NOT_RENTED", 
                        lease.getPropertyId());
            }
        } catch (Exception e) {
            log.error("Error handling lease status change event: ", e);
            throw new RuntimeException("Failed to handle lease status change event", e);
        }
    }
}

