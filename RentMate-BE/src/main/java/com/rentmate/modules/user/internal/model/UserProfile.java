package com.rentmate.modules.user.internal.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "user_profiles")
@Getter
@Setter
@NoArgsConstructor
public class UserProfile {

    @Id
    private UUID userId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false)
    private String fullName;

    private String avatarUrl;
    private String phoneNumber;
    private String address; // Full address string (for backward compatibility)
    
    @Column(name = "street_number", length = 50)
    private String streetNumber;
    
    @Column(name = "street_name", length = 200)
    private String streetName;
    
    @Column(name = "ward", length = 200)
    private String ward;
    
    @Column(name = "district", length = 200)
    private String district;
    
    @Column(name = "city", length = 200)
    private String city;
    
    @Column(name = "latitude")
    private Double latitude;
    
    @Column(name = "longitude")
    private Double longitude;

    public UserProfile(User user, String fullName) {
        this.user = user;
        this.fullName = fullName;
    }
}
