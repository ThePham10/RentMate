package com.rentmate.modules.property.internal.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "property_amenities")
@Getter
@Setter
@NoArgsConstructor
public class PropertyAmenity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false)
    private Property property;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "amenity_id", nullable = false)
    private Amenity amenity;
    
    public PropertyAmenity(Property property, Amenity amenity) {
        this.property = property;
        this.amenity = amenity;
    }
}

