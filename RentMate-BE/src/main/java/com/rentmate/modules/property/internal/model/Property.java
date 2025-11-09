package com.rentmate.modules.property.internal.model;

import com.rentmate.core.common.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.util.UUID;
import java.util.HashSet;
import java.util.Set;

import com.rentmate.modules.user.api.dto.UserResponse;
import java.time.Instant;

@Entity
@Table(name = "app_properties")
@Getter
@Setter
@NoArgsConstructor

public class Property extends BaseEntity {
    @Id
    private UUID propertyID;

    // Title, Description, 
    @Column(name = "title", nullable = false, unique = false)
    private String title;

    @Column(name = "description", nullable = false, unique = false, length = 2000)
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
    @Column(name = "address", nullable = false, unique = false, length = 500)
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

    @Column(name = "manager_id", nullable = true)
    private UUID managerID;

    @Column(name = "tenant_id", nullable = true)
    private UUID tenantID;

    @Column(name = "rented_date", nullable = true)
    private Instant rentedDate;

    @Column(name = "expiration_date", nullable = true)
    private Instant expirationDate;

    @Column(name = "price", nullable = true)
    private Long price;

    public Property(UUID propertyID, String title, String description, Type type, String address, Status status, UUID landlordID, Long price) {
        this.propertyID = propertyID;
        this.title = title;
        this.description = description;
        this.type = type;
        this.address = address;
        this.status = status;
        this.landlordID = landlordID;
        this.price = price;
    }
}
