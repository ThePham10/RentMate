package com.rentmate.modules.notification.internal.model;

import com.rentmate.core.common.BaseEntity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "notifications")
@Getter
@Setter
@NoArgsConstructor
public class Notification extends BaseEntity {
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "event_id", nullable = false)
    private NotificationEvent event;

    @Enumerated(EnumType.STRING)
    @Column(length = 30, nullable = false)
    private NotificationStatusName status;

    @Column(name = "description", length = 1000, nullable = false)
    private String description;

    @Column(name = "receiver_id", nullable = false)
    private UUID receiverId;

    public Notification(NotificationEvent event, NotificationStatusName status, String description, UUID receiver_id) {
        this.event = event;
        this.status = status;
        this.description = description;
        this.receiverId = receiver_id;
    }
}
