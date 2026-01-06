package com.rentmate.modules.maintenance.internal.model;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import com.rentmate.core.common.BaseEntity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "app_maintenances")
@Getter
@Setter
@NoArgsConstructor
public class Maintenance extends BaseEntity {
    @Column(name = "property_id", nullable = false)
    private UUID propertyID;

    @Column(name = "description", nullable = false, length = 2000)
    private String description;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "maintenance_status_id", nullable = false)
    private MaintenanceStatus status;

    @OneToMany(mappedBy = "maintenance", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<MaintenanceImage> images = new ArrayList<>();

    public void addImage(MaintenanceImage image) {
        images.add(image);
        image.setMaintenance(this);
    }

    public void removeImage(MaintenanceImage image) {
        images.remove(image);
        image.setMaintenance(null);
    }
}
