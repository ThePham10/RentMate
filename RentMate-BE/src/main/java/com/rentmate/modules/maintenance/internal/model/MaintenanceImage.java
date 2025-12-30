package com.rentmate.modules.maintenance.internal.model;

import com.rentmate.core.common.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "maintenance_images")
@Getter
@Setter
@NoArgsConstructor
public class MaintenanceImage extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "maintenance_id", nullable = false)
    private Maintenance maintenance;

    @Column(name = "image_url", nullable = false, length = 1000)
    private String imageUrl;

    @Column(name = "display_order")
    private Integer displayOrder;

    public MaintenanceImage(Maintenance maintenance, String imageUrl, Integer displayOrder) {
        this.maintenance = maintenance;
        this.imageUrl = imageUrl;
        this.displayOrder = displayOrder;
    }
}
