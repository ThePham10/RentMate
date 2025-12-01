package com.rentmate.modules.property.internal.model;

import com.rentmate.core.common.BaseEntity;
import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;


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
    @JoinColumn(name = "type_id", nullable = false)
    private Type type;
    
    // Address (So nha, Duong, Phuong, Thanh pho, Country), Price
    // Address -> String -> "23 Nguyen Van Linh, Phuoc My, Nha Trang, Viet Nam"
    @Column(name = "address", nullable = false, length = 500)
    private String address;

    @Column(name = "city", nullable = false, length = 500)
    private String city;

    // Status (Not Rent, Rented), Tenant, Rented Date, Expiration Date
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "status_id", nullable = false)
    private Status status;

    @Column(name = "landlord_id", nullable = false)
    private UUID landlordID;

    @Column(name = "manager_id")
    private UUID managerID;

    @Column(name = "price", nullable = false)
    @Min(value = 1000000, message = "Price must be at least 1,000,000 VND")
    private Long price;
    
    @OneToMany(mappedBy = "property", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<PropertyImage> images = new ArrayList<>();
    
    @OneToMany(mappedBy = "property", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<PropertyAmenity> amenities = new ArrayList<>();
    
    @Column(name = "latitude")
    private Double latitude;
    
    @Column(name = "longitude")
    private Double longitude;

    public Property(String title, String description, Type type, String address, String city, Status status, UUID landlordID, Long price) {
        this.title = title;
        this.description = description;
        this.type = type;
        this.address = address;
        this.city = city;
        this.status = status;
        this.landlordID = landlordID;
        this.price = price;
    }
    
    public void addImage(PropertyImage image) {
        images.add(image);
        image.setProperty(this);
    }
    
    public void removeImage(PropertyImage image) {
        images.remove(image);
        image.setProperty(null);
    }
    
    public void addAmenity(PropertyAmenity propertyAmenity) {
        amenities.add(propertyAmenity);
        propertyAmenity.setProperty(this);
    }
    
    public void removeAmenity(PropertyAmenity propertyAmenity) {
        amenities.remove(propertyAmenity);
        propertyAmenity.setProperty(null);
    }

}
