package com.rentmate.modules.property.internal.consumer;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.modules.property.api.dto.PropertyStatusChangeEvent;
import com.rentmate.modules.property.internal.config.PropertyRabbitMQConfig;
import com.rentmate.modules.property.internal.model.Property;
import com.rentmate.modules.property.internal.model.Status;
import com.rentmate.modules.property.internal.model.StatusName;
import com.rentmate.modules.property.internal.repository.PropertyRepository;
import com.rentmate.modules.property.internal.repository.StatusRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class PropertyStatusConsumer {

    private final PropertyRepository propertyRepository;
    private final StatusRepository statusRepository;

    @RabbitListener(queues = PropertyRabbitMQConfig.QUEUE_PROPERTY_STATUS,
                    containerFactory = "propertyListenerContainerFactory")
    @Transactional
    public void handlePropertyStatusChange(PropertyStatusChangeEvent event) {
        log.info("Received property status change event: propertyId={}, newStatus={}", 
                event.getPropertyId(), event.getNewStatus());

        try {
            Property property = propertyRepository.findById(event.getPropertyId())
                    .orElseThrow(() -> new ResourceNotFoundException("Property", "id", event.getPropertyId().toString()));

            StatusName statusName = StatusName.valueOf(event.getNewStatus());
            Status newStatus = statusRepository.findByName(statusName)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Status", "name", statusName.name()));

            property.setStatus(newStatus);
            propertyRepository.save(property);

            log.info("Updated property status: propertyId={}, newStatus={}", 
                    event.getPropertyId(), event.getNewStatus());
        } catch (Exception e) {
            log.error("Error handling property status change event: ", e);
            throw new RuntimeException("Failed to handle property status change event", e);
        }
    }
}

