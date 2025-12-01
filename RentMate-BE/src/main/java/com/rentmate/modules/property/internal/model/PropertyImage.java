package com.rentmate.modules.property.internal.model;

import com.rentmate.core.common.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "property_images")
@Getter
@Setter
@NoArgsConstructor
public class PropertyImage extends BaseEntity {
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false)
    private Property property;
    
    @Column(name = "image_url", nullable = false, length = 1000)
    private String imageUrl;
    
    @Column(name = "display_order")
    private Integer displayOrder;
    
    public PropertyImage(Property property, String imageUrl, Integer displayOrder) {
        this.property = property;
        this.imageUrl = imageUrl;
        this.displayOrder = displayOrder;
    }
}

