package com.rentmate.modules.notification.internal.service;

import com.rentmate.modules.notification.api.dto.EmailNotificationDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class EmailService {

    public void sendWelcomeEmail(EmailNotificationDto notification) {
        log.info("--- Start send email ---");
        try {
            Thread.sleep(2000);
            log.info("TO: {}", notification.getTo());
            log.info("SUBJECT: {}", notification.getSubject());
            log.info("BODY: {}", notification.getBody());
            log.info("--- Send Email successfully ---");
        } catch (InterruptedException e) {
            log.error("Error when sending email", e);
        }
    }
}
