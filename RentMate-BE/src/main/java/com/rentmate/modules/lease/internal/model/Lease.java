package com.rentmate.modules.lease.internal.model;

import com.rentmate.core.common.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "leases")
@Getter
@Setter
@NoArgsConstructor
public class Lease extends BaseEntity {
    @Column(name = "landlord_id", nullable = false)
    private UUID landlordId;

    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;

    @Column(name = "property_id", nullable = false)
    private UUID propertyId;

    @Column(name = "description")
    private String description;

    @Column(name = "start_date", nullable = false)
    private Instant startDate;

    @Column(name = "end_date", nullable = false)
    private Instant endDate;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinTable(
            name = "lease_status",
            joinColumns = @JoinColumn(name = "lease_id"),
            inverseJoinColumns = @JoinColumn(name = "status_id")
    )
    private LeaseStatus status;

    @Column(name = "amount", nullable = false)
    private Long amount;

    @Column(name = "document_url")
    private String documentUrl;

    @Column(name = "transaction_id")
    private UUID transactionId;

    public Lease(UUID landlordId, UUID tenantId, UUID propertyId, String description, Instant startDate, Instant endDate, LeaseStatus status) {
        this.landlordId = landlordId;
        this.tenantId = tenantId;
        this.propertyId = propertyId;
        this.description = description;
        this.startDate = startDate;
        this.endDate = endDate;
        this.status = status;
    }
}
