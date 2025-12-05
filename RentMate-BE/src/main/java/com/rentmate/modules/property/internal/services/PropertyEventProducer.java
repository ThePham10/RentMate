package com.rentmate.modules.property.internal.services;

import com.rentmate.modules.property.api.dto.PropertyStatusChangeEvent;
import com.rentmate.modules.property.internal.config.PropertyRabbitMQConfig;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class PropertyEventProducer {

    private final RabbitTemplate propertyRabbitTemplate;

    public PropertyEventProducer(@Qualifier("propertyRabbitTemplate") RabbitTemplate propertyRabbitTemplate) {
        this.propertyRabbitTemplate = propertyRabbitTemplate;
    }

    public void publishPropertyStatusChange(PropertyStatusChangeEvent event) {
        try {
            propertyRabbitTemplate.convertAndSend(
                    PropertyRabbitMQConfig.EXCHANGE_NAME,
                    PropertyRabbitMQConfig.ROUTING_KEY_PROPERTY_STATUS,
                    event
            );
            log.info("Published property status change event: propertyId={}, newStatus={}", 
                    event.getPropertyId(), event.getNewStatus());
        } catch (Exception e) {
            log.error("Failed to publish property status change event: ", e);
            throw new RuntimeException("Failed to publish property status change event", e);
        }
    }
}

