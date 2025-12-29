package com.rentmate.modules.property.dto;

import com.rentmate.modules.property.internal.model.Property;
import com.rentmate.modules.property.internal.model.PropertyImage;

import lombok.Data;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Data
public class PropertyResponse {
    private UUID id;
    private String title;
    private String description;
    private String type;
    private String address;
    private String streetNumber;
    private String streetName;
    private String ward;
    private String district;
    private String city;
    private UUID landlordID;
    private UUID managerID;
    private Long price;
    private String status;
    private List<String> imageUrls;
    private List<PropertyImageResponse> images;
    private List<String> amenities;
    private Double latitude;
    private Double longitude;

    public static PropertyResponse fromProperty (Property property) {
        PropertyResponse dto = new PropertyResponse();
        dto.setId(property.getId());
        dto.setTitle(property.getTitle());
        dto.setDescription(property.getDescription());
        dto.setAddress(property.getAddress());
        dto.setStreetNumber(property.getStreetNumber());
        dto.setStreetName(property.getStreetName());
        dto.setWard(property.getWard());
        dto.setDistrict(property.getDistrict());
        dto.setCity(property.getCity());
        dto.setLandlordID(property.getLandlordID());
        dto.setManagerID(property.getManagerID());
        dto.setPrice(property.getPrice());
        dto.setStatus(property.getStatus().getName().name());
        dto.setType(property.getType().getName().name());
        dto.setLatitude(property.getLatitude());
        dto.setLongitude(property.getLongitude());
        
        if (property.getImages() != null && !property.getImages().isEmpty()) {
            List<PropertyImage> sortedImages = property.getImages().stream()
                .sorted((i1, i2) -> {
                    if (i1.getDisplayOrder() == null) return 1;
                    if (i2.getDisplayOrder() == null) return -1;
                    return i1.getDisplayOrder().compareTo(i2.getDisplayOrder());
                })
                .collect(Collectors.toList());

            dto.setImageUrls(sortedImages.stream()
                .map(PropertyImage::getImageUrl)
                .collect(Collectors.toList()));

            dto.setImages(sortedImages.stream()
                .map(PropertyImageResponse::fromEntity)
                .collect(Collectors.toList()));
        }
        
        if (property.getAmenities() != null) {
            dto.setAmenities(property.getAmenities().stream()
                .map(pa -> pa.getAmenity().getName().name())
                .collect(Collectors.toList()));
        }

        return dto;
    }
}