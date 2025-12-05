package com.rentmate.modules.lease.internal.services;

import com.rentmate.modules.lease.api.dto.LeaseStatusChangeEvent;
import com.rentmate.modules.lease.internal.config.LeaseRabbitMQConfig;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class LeaseEventProducer {

    private final RabbitTemplate leaseRabbitTemplate;

    public LeaseEventProducer(@Qualifier("leaseRabbitTemplate") RabbitTemplate leaseRabbitTemplate) {
        this.leaseRabbitTemplate = leaseRabbitTemplate;
    }

    public void publishLeaseStatusChange(LeaseStatusChangeEvent event) {
        try {
            leaseRabbitTemplate.convertAndSend(
                    LeaseRabbitMQConfig.EXCHANGE_NAME,
                    LeaseRabbitMQConfig.ROUTING_KEY_LEASE_STATUS,
                    event
            );
            log.info("Published lease status change event: leaseId={}, newStatus={}", 
                    event.getLeaseId(), event.getNewStatus());
        } catch (Exception e) {
            log.error("Failed to publish lease status change event: ", e);
            throw new RuntimeException("Failed to publish lease status change event", e);
        }
    }
}

