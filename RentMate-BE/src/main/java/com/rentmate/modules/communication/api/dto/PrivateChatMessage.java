package com.rentmate.modules.communication.api.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@NoArgsConstructor
@AllArgsConstructor
public class PrivateChatMessage {

    private String senderEmail;
    private String receiverEmail;
    private String content;
    private String createdAt;
}
