package com.rentmate.modules.notification.api.dto;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EmailNotificationDto implements Serializable {
    private String to;
    private String subject;
    private String body;
}
