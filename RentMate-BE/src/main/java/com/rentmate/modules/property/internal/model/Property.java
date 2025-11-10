package com.rentmate.modules.property.internal.model;

import com.rentmate.core.common.BaseEntity;
import io.swagger.v3.oas.annotations.info.Info;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.util.UUID;

import java.time.Instant;

@Entity
@Table(name = "app_properties")
@Getter
@Setter
@NoArgsConstructor

public class Property extends BaseEntity {
    // Title, Description,
    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "description", nullable = false, length = 2000)
    private String description;
    // Type (House, Apartment), Manager, Landlord, List<Images>

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinTable(
            name = "property_type",
            joinColumns = @JoinColumn(name = "property_id"),
            inverseJoinColumns = @JoinColumn(name = "type_id")
    )
    private Type type;
    
    // Address (So nha, Duong, Phuong, Thanh pho, Country), Price
    // Address -> String -> "23 Nguyen Van Linh, Phuoc My, Nha Trang, Viet Nam"
    @Column(name = "address", nullable = false, length = 500)
    private String address;

    // Status (Not Rent, Rented), Tenant, Rented Date, Expiration Date
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinTable(
            name = "property_status",
            joinColumns = @JoinColumn(name = "property_id"),
            inverseJoinColumns = @JoinColumn(name = "status_id")
    )
    private Status status;

    // ???????????????????????
    @Column(name = "landlord_id", nullable = false)
    private UUID landlordID;

    @Column(name = "manager_id")
    private UUID managerID;

    @Column(name = "tenant_id")
    private UUID tenantID;

    @Column(name = "rented_date")
    private Instant rentedDate;

    @Column(name = "expiration_date")
    private Instant expirationDate;

    @Column(name = "price")
    private Long price;

    public Property(String title, String description, Type type, String address, Status status, UUID landlordID, Long price) {
        this.title = title;
        this.description = description;
        this.type = type;
        this.address = address;
        this.status = status;
        this.landlordID = landlordID;
        this.price = price;
    }

}
