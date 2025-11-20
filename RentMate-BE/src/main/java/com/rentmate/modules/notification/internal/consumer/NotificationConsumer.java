package com.rentmate.modules.notification.internal.consumer;

import com.rentmate.modules.notification.api.dto.EmailNotificationDto;
import com.rentmate.modules.notification.internal.config.NotificationRabbitMQConfig;
import com.rentmate.modules.notification.internal.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationConsumer {

    private final EmailService emailService;

    @RabbitListener(queues = NotificationRabbitMQConfig.QUEUE_EMAIL)
    public void handleEmailNotification(EmailNotificationDto notification) {
        log.info("RabbitMQ: Received request sending email for {}", notification.getTo());
        emailService.sendWelcomeEmail(notification);
    }
}
