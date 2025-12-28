package com.rentmate.modules.property.internal.services;

import java.io.IOException;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.multipart.MultipartFile;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.core.mapbox.MapboxService;
import com.rentmate.core.storage.FileStorageService;
import com.rentmate.modules.property.dto.CreatePropertyRequest;
import com.rentmate.modules.property.dto.PropertyResponse;
import com.rentmate.modules.property.dto.UpdatePropertyRequest;
import com.rentmate.modules.property.internal.model.Amenity;
import com.rentmate.modules.property.internal.model.AmenityName;
import com.rentmate.modules.property.internal.model.Property;
import com.rentmate.modules.property.internal.model.PropertyAmenity;
import com.rentmate.modules.property.internal.model.PropertyImage;
import com.rentmate.modules.property.internal.model.Status;
import com.rentmate.modules.property.internal.model.StatusName;
import com.rentmate.modules.property.internal.model.Type;
import com.rentmate.modules.property.internal.model.TypeName;
import com.rentmate.modules.property.internal.repository.AmenityRepository;
import com.rentmate.modules.property.internal.repository.PropertyAmenityRepository;
import com.rentmate.modules.property.internal.repository.PropertyImageRepository;
import com.rentmate.modules.property.internal.repository.PropertyRepository;
import com.rentmate.modules.property.internal.repository.StatusRepository;
import com.rentmate.modules.property.internal.repository.TypeRepository;
import com.rentmate.modules.user.api.ProfileService;

@ExtendWith(MockitoExtension.class)
class PropertyServiceImplTest {

    @Mock
    private PropertyRepository propertyRepository;

    @Mock
    private TypeRepository typeRepository;

    @Mock
    private StatusRepository statusRepository;

    @Mock
    private ProfileService profileService;

    @Mock
    private MapboxService mapboxService;

    @Mock
    private AmenityRepository amenityRepository;

    @Mock
    private PropertyAmenityRepository propertyAmenityRepository;

    @Mock
    private PropertyImageRepository propertyImageRepository;

    @Mock
    private FileStorageService fileStorageService;

    @InjectMocks
    private PropertyServiceImpl propertyService;

    private CreatePropertyRequest createRequest;
    private UpdatePropertyRequest updateRequest;
    private Property property;
    private Type type;
    private Status status;
    private UUID propertyId;
    private UUID landlordId;

    @BeforeEach
    void setUp() {
        propertyId = UUID.randomUUID();
        landlordId = UUID.randomUUID();

        type = new Type();
        type.setName(TypeName.APARTMENT);

        status = new Status();
        status.setName(StatusName.NOT_RENTED);

        property = new Property();
        property.setId(propertyId);
        property.setTitle("Test Property");
        property.setDescription("Test Description");
        property.setType(type);
        property.setStatus(status);
        property.setLandlordID(landlordId);
        property.setPrice(5000000L);
        property.setAddress("123 Test St, Ward 1, District 1, Ho Chi Minh City");
        property.setCity("Ho Chi Minh City");

        createRequest = new CreatePropertyRequest();
        createRequest.setTitle("New Property");
        createRequest.setDescription("New Description");
        createRequest.setType("APARTMENT");
        createRequest.setStreetNumber("123");
        createRequest.setStreetName("Test St");
        createRequest.setWard("Ward 1");
        createRequest.setDistrict("District 1");
        createRequest.setCity("Ho Chi Minh City");
        createRequest.setPrice(5000000L);

        updateRequest = new UpdatePropertyRequest();
    }

    // Feature 1: createProperty
    @Test
    void createProperty_HappyPath_ReturnsPropertyResponse() {
        // Arrange
        Map<String, Object> mapboxResult = new HashMap<>();
        mapboxResult.put("address", "123 Test St, Ward 1, District 1, Ho Chi Minh City, Vietnam");
        mapboxResult.put("city", "Ho Chi Minh City");
        mapboxResult.put("latitude", 10.7769);
        mapboxResult.put("longitude", 106.7009);

        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(true);
        when(typeRepository.findByName(TypeName.APARTMENT)).thenReturn(Optional.of(type));
        when(statusRepository.findByName(StatusName.NOT_RENTED)).thenReturn(Optional.of(status));
        when(mapboxService.validateAndGeocodeAddress(anyString(), eq(true))).thenReturn(mapboxResult);
        when(propertyRepository.save(any(Property.class))).thenReturn(property);
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        // Act
        PropertyResponse result = propertyService.createProperty(createRequest, landlordId);

        // Assert
        assertNotNull(result);
        verify(propertyRepository).save(any(Property.class));
    }

    @Test
    void createProperty_NotLandlordOrManager_ThrowsIllegalStateException() {
        // Arrange
        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(false);
        when(profileService.userHasRole(landlordId, "ROLE_PROPERTY_MANAGER")).thenReturn(false);

        // Act & Assert
        assertThrows(IllegalStateException.class, () -> propertyService.createProperty(createRequest, landlordId));
        verify(propertyRepository, never()).save(any());
    }

    @Test
    void createProperty_PriceTooLow_ThrowsIllegalStateException() {
        // Arrange
        createRequest.setPrice(500000L); // Below minimum
        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(true);

        // Act & Assert
        assertThrows(IllegalStateException.class, () -> propertyService.createProperty(createRequest, landlordId));
    }

    @Test
    void createProperty_TypeNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(true);
        when(typeRepository.findByName(TypeName.APARTMENT)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, () -> propertyService.createProperty(createRequest, landlordId));
    }

    @Test
    void createProperty_MinimumPriceBoundary_Succeeds() {
        // Arrange
        createRequest.setPrice(1_000_000L); // exactly minimum
        Map<String, Object> mapboxResult = new HashMap<>();
        mapboxResult.put("address", "123 Test St, Ward 1, District 1, Ho Chi Minh City, Vietnam");
        mapboxResult.put("city", "Ho Chi Minh City");

        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(true);
        when(typeRepository.findByName(TypeName.APARTMENT)).thenReturn(Optional.of(type));
        when(statusRepository.findByName(StatusName.NOT_RENTED)).thenReturn(Optional.of(status));
        when(mapboxService.validateAndGeocodeAddress(anyString(), eq(true))).thenReturn(mapboxResult);
        when(propertyRepository.save(any(Property.class))).thenReturn(property);
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        // Act
        PropertyResponse result = propertyService.createProperty(createRequest, landlordId);

        // Assert
        assertNotNull(result);
        verify(propertyRepository).save(any(Property.class));
    }

    // Feature 2: getPropertyById
    @Test
    void getPropertyById_HappyPath_ReturnsPropertyResponse() {
        // Arrange
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        // Act
        PropertyResponse result = propertyService.getPropertyById(propertyId);

        // Assert
        assertNotNull(result);
        verify(propertyRepository).findById(propertyId);
    }

    @Test
    void getPropertyById_PropertyNotFound_ThrowsIllegalStateException() {
        // Arrange
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(IllegalStateException.class, () -> propertyService.getPropertyById(propertyId));
    }

    // Feature 3: getAllProperties
    @Test
    void getAllProperties_HappyPath_ReturnsList() {
        // Arrange
        List<Property> properties = Arrays.asList(property);
        when(propertyRepository.findAll()).thenReturn(properties);

        // Act
        List<PropertyResponse> result = propertyService.getAllProperties();

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    void getAllProperties_EmptyList_ReturnsEmptyList() {
        // Arrange
        when(propertyRepository.findAll()).thenReturn(Collections.emptyList());

        // Act
        List<PropertyResponse> result = propertyService.getAllProperties();

        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    // Feature 4: getAllPropertiesByCity
    @Test
    void getAllPropertiesByCity_HappyPath_ReturnsList() {
        // Arrange
        String city = "Ho Chi Minh City";
        List<Property> properties = Arrays.asList(property);
        when(propertyRepository.findByCity(city)).thenReturn(properties);

        // Act
        List<PropertyResponse> result = propertyService.getAllPropertiesByCity(city);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    void getAllPropertiesByCity_NullCity_ThrowsIllegalStateException() {
        // Act & Assert
        assertThrows(IllegalStateException.class, () -> propertyService.getAllPropertiesByCity(null));
    }

    @Test
    void getAllPropertiesByCity_BlankCity_ThrowsIllegalStateException() {
        // Act & Assert
        assertThrows(IllegalStateException.class, () -> propertyService.getAllPropertiesByCity("   "));
    }

    // Feature 5: getAllPropertiesByType
    @Test
    void getAllPropertiesByType_HappyPath_ReturnsList() {
        // Arrange
        List<Property> properties = Arrays.asList(property);
        when(typeRepository.findByName(TypeName.APARTMENT)).thenReturn(Optional.of(type));
        when(propertyRepository.findByType(type)).thenReturn(Optional.of(properties));

        // Act
        Optional<List<Property>> result = propertyService.getAllPropertiesByType("APARTMENT");

        // Assert
        assertTrue(result.isPresent());
        assertEquals(1, result.get().size());
    }

    @Test
    void getAllPropertiesByType_InvalidType_ThrowsIllegalStateException() {
        // Act & Assert
        assertThrows(IllegalStateException.class, () -> propertyService.getAllPropertiesByType("INVALID"));
    }

    @Test
    void getAllPropertiesByType_TypeNotFound_ThrowsIllegalStateException() {
        // Arrange
        when(typeRepository.findByName(TypeName.APARTMENT)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(IllegalStateException.class, () -> propertyService.getAllPropertiesByType("APARTMENT"));
    }

    // Feature 6: getAllPropertiesByStatus
    @Test
    void getAllPropertiesByStatus_HappyPath_ReturnsList() {
        // Arrange
        List<Property> properties = Arrays.asList(property);
        when(statusRepository.findByName(StatusName.NOT_RENTED)).thenReturn(Optional.of(status));
        when(propertyRepository.findByStatus(status)).thenReturn(Optional.of(properties));

        // Act
        Optional<List<Property>> result = propertyService.getAllPropertiesByStatus("NOT_RENTED");

        // Assert
        assertTrue(result.isPresent());
        assertEquals(1, result.get().size());
    }

    @Test
    void getAllPropertiesByStatus_InvalidStatus_ThrowsIllegalStateException() {
        // Act & Assert
        assertThrows(IllegalStateException.class, () -> propertyService.getAllPropertiesByStatus("INVALID"));
    }

    // Feature 7: getPropertyPriceById
    @Test
    void getPropertyPriceById_HappyPath_ReturnsPrice() {
        // Arrange
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        // Act
        Long result = propertyService.getPropertyPriceById(propertyId);

        // Assert
        assertEquals(5000000L, result);
    }

    @Test
    void getPropertyPriceById_PropertyNotFound_ThrowsIllegalStateException() {
        // Arrange
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(IllegalStateException.class, () -> propertyService.getPropertyPriceById(propertyId));
    }

    // Feature 8: updateProperty
    @Test
    void updateProperty_HappyPath_ReturnsUpdatedProperty() {
        // Arrange
        updateRequest.setTitle("Updated Title");
        updateRequest.setDescription("Updated Description");
        updateRequest.setPrice(6000000L);
        
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        when(propertyRepository.save(any(Property.class))).thenReturn(property);
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        // Act
        PropertyResponse result = propertyService.updateProperty(propertyId, updateRequest);

        // Assert
        assertNotNull(result);
        verify(propertyRepository).save(property);
    }

    @Test
    void updateProperty_BlankTitle_ThrowsIllegalStateException() {
        // Arrange
        updateRequest.setTitle("   ");
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        // Act & Assert
        assertThrows(IllegalStateException.class, () -> propertyService.updateProperty(propertyId, updateRequest));
    }

    @Test
    void updateProperty_PriceTooLow_ThrowsIllegalStateException() {
        // Arrange
        updateRequest.setPrice(500000L);
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        // Act & Assert
        assertThrows(IllegalStateException.class, () -> propertyService.updateProperty(propertyId, updateRequest));
    }

    @Test
    void updateProperty_PropertyNotFound_ThrowsIllegalStateException() {
        // Arrange
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(IllegalStateException.class, () -> propertyService.updateProperty(propertyId, updateRequest));
    }

    // Feature 9: deleteProperty
    @Test
    void deleteProperty_HappyPath_DeletesProperty() {
        // Arrange
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        // Act
        propertyService.deleteProperty(propertyId);

        // Assert
        verify(propertyRepository).delete(property);
    }

    @Test
    void deleteProperty_PropertyNotFound_ThrowsIllegalStateException() {
        // Arrange
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(IllegalStateException.class, () -> propertyService.deleteProperty(propertyId));
        verify(propertyRepository, never()).delete(any());
    }

    // Feature 10: uploadPropertyImages
    @Test
    void uploadPropertyImages_HappyPath_ReturnsPropertyResponse() throws IOException {
        // Arrange
        MultipartFile file1 = mock(MultipartFile.class);
        MultipartFile file2 = mock(MultipartFile.class);
        List<MultipartFile> files = Arrays.asList(file1, file2);
        List<String> imageUrls = Arrays.asList("url1", "url2");

        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        when(propertyImageRepository.countByProperty(property)).thenReturn(0L);
        when(fileStorageService.uploadFiles(anyList(), anyString())).thenReturn(imageUrls);
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        // Act
        PropertyResponse result = propertyService.uploadPropertyImages(propertyId, files, landlordId);

        // Assert
        assertNotNull(result);
        verify(fileStorageService).uploadFiles(anyList(), anyString());
    }

    @Test
    void uploadPropertyImages_UnauthorizedUser_ThrowsIllegalStateException() {
        // Arrange
        UUID otherUserId = UUID.randomUUID();
        List<MultipartFile> files = Arrays.asList(mock(MultipartFile.class));
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        property.setManagerID(null); // Ensure manager is null

        // Act & Assert
        assertThrows(IllegalStateException.class, 
                () -> propertyService.uploadPropertyImages(propertyId, files, otherUserId));
    }

    @Test
    void uploadPropertyImages_OneSlotLeft_UploadsOnlyRemainingSlots() throws IOException {
        // Arrange
        MultipartFile file1 = mock(MultipartFile.class);
        MultipartFile file2 = mock(MultipartFile.class);
        List<MultipartFile> files = Arrays.asList(file1, file2);
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        when(propertyImageRepository.countByProperty(property)).thenReturn(4L); // one slot left
        when(fileStorageService.uploadFiles(anyList(), anyString())).thenReturn(List.of("url-only-one"));
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        // Act
        PropertyResponse result = propertyService.uploadPropertyImages(propertyId, files, landlordId);

        // Assert
        assertNotNull(result);
        verify(fileStorageService).uploadFiles(argThat(list -> list.size() == 1), anyString());
    }

    @Test
    void uploadPropertyImages_MaxImagesReached_ThrowsIllegalStateException() {
        // Arrange
        List<MultipartFile> files = Arrays.asList(mock(MultipartFile.class));
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        when(propertyImageRepository.countByProperty(property)).thenReturn(5L);

        // Act & Assert
        assertThrows(IllegalStateException.class, 
                () -> propertyService.uploadPropertyImages(propertyId, files, landlordId));
    }

    // Feature 11: updatePropertyImage
    @Test
    void updatePropertyImage_HappyPath_ReturnsPropertyResponse() throws IOException {
        // Arrange
        UUID imageId = UUID.randomUUID();
        MultipartFile file = mock(MultipartFile.class);
        PropertyImage propertyImage = new PropertyImage();
        propertyImage.setId(imageId);
        propertyImage.setProperty(property);

        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        when(propertyImageRepository.findByIdAndProperty(imageId, property)).thenReturn(Optional.of(propertyImage));
        when(fileStorageService.uploadFile(file, "properties/" + propertyId)).thenReturn("new-url");
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        // Act
        PropertyResponse result = propertyService.updatePropertyImage(propertyId, imageId, file, landlordId);

        // Assert
        assertNotNull(result);
        verify(fileStorageService).uploadFile(file, "properties/" + propertyId);
    }

    @Test
    void updatePropertyImage_UnauthorizedUser_ThrowsIllegalStateException() {
        // Arrange
        UUID imageId = UUID.randomUUID();
        UUID otherUserId = UUID.randomUUID();
        MultipartFile file = mock(MultipartFile.class);
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        property.setManagerID(null); // Ensure manager is null

        // Act & Assert
        assertThrows(IllegalStateException.class, 
                () -> propertyService.updatePropertyImage(propertyId, imageId, file, otherUserId));
    }

    // Feature 12: deletePropertyImage
    @Test
    void deletePropertyImage_HappyPath_ReturnsPropertyResponse() throws IOException {
        // Arrange
        UUID imageId = UUID.randomUUID();
        PropertyImage propertyImage = new PropertyImage();
        propertyImage.setId(imageId);
        propertyImage.setProperty(property);
        propertyImage.setImageUrl("http://example.com/image.jpg");

        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        when(propertyImageRepository.findByIdAndProperty(imageId, property)).thenReturn(Optional.of(propertyImage));
        when(propertyImageRepository.findByPropertyOrderByDisplayOrderAsc(property)).thenReturn(Collections.emptyList());
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        // Act
        PropertyResponse result = propertyService.deletePropertyImage(propertyId, imageId, landlordId);

        // Assert
        assertNotNull(result);
        verify(propertyImageRepository).delete(propertyImage);
    }

    @Test
    void deletePropertyImage_UnauthorizedUser_ThrowsIllegalStateException() {
        // Arrange
        UUID imageId = UUID.randomUUID();
        UUID otherUserId = UUID.randomUUID();
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        property.setManagerID(null); // Ensure manager is null

        // Act & Assert
        assertThrows(IllegalStateException.class, 
                () -> propertyService.deletePropertyImage(propertyId, imageId, otherUserId));
    }

    // Feature 13: addAmenity
    @Test
    void addAmenity_HappyPath_ReturnsPropertyResponse() {
        // Arrange
        Amenity amenity = new Amenity();
        amenity.setName(AmenityName.WIFI);

        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        when(propertyAmenityRepository.countByProperty(property)).thenReturn(0L);
        when(amenityRepository.findByName(AmenityName.WIFI)).thenReturn(Optional.of(amenity));
        when(propertyAmenityRepository.findByPropertyAndAmenity(property, amenity)).thenReturn(Optional.empty());
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        // Act
        PropertyResponse result = propertyService.addAmenity(propertyId, "WIFI", landlordId);

        // Assert
        assertNotNull(result);
        verify(propertyAmenityRepository).save(any(PropertyAmenity.class));
    }

    @Test
    void addAmenity_MaxAmenitiesReached_ThrowsIllegalStateException() {
        // Arrange
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        when(propertyAmenityRepository.countByProperty(property)).thenReturn(4L);

        // Act & Assert
        assertThrows(IllegalStateException.class, 
                () -> propertyService.addAmenity(propertyId, "WIFI", landlordId));
    }

    @Test
    void addAmenity_InvalidAmenityName_ThrowsIllegalStateException() {
        // Arrange
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        when(propertyAmenityRepository.countByProperty(property)).thenReturn(0L);

        // Act & Assert
        assertThrows(IllegalStateException.class, 
                () -> propertyService.addAmenity(propertyId, "INVALID", landlordId));
    }

    @Test
    void addAmenity_AtAmenityLimitMinusOne_AllowsLastAmenity() {
        // Arrange
        Amenity amenity = new Amenity();
        amenity.setName(AmenityName.WIFI);

        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        when(propertyAmenityRepository.countByProperty(property)).thenReturn(3L); // boundary just below max
        when(amenityRepository.findByName(AmenityName.WIFI)).thenReturn(Optional.of(amenity));
        when(propertyAmenityRepository.findByPropertyAndAmenity(property, amenity)).thenReturn(Optional.empty());
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        // Act
        PropertyResponse result = propertyService.addAmenity(propertyId, "WIFI", landlordId);

        // Assert
        assertNotNull(result);
        verify(propertyAmenityRepository).save(any(PropertyAmenity.class));
    }

    @Test
    void addAmenity_AmenityAlreadyExists_ThrowsIllegalStateException() {
        // Arrange
        Amenity amenity = new Amenity();
        amenity.setName(AmenityName.WIFI);
        PropertyAmenity existingPropertyAmenity = new PropertyAmenity();

        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        when(propertyAmenityRepository.countByProperty(property)).thenReturn(0L);
        when(amenityRepository.findByName(AmenityName.WIFI)).thenReturn(Optional.of(amenity));
        when(propertyAmenityRepository.findByPropertyAndAmenity(property, amenity))
                .thenReturn(Optional.of(existingPropertyAmenity));

        // Act & Assert
        assertThrows(IllegalStateException.class, 
                () -> propertyService.addAmenity(propertyId, "WIFI", landlordId));
    }

    // Feature 14: removeAmenity
    @Test
    void removeAmenity_HappyPath_ReturnsPropertyResponse() {
        // Arrange
        Amenity amenity = new Amenity();
        amenity.setName(AmenityName.WIFI);
        PropertyAmenity propertyAmenity = new PropertyAmenity(property, amenity);

        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        when(amenityRepository.findByName(AmenityName.WIFI)).thenReturn(Optional.of(amenity));
        when(propertyAmenityRepository.findByPropertyAndAmenity(property, amenity))
                .thenReturn(Optional.of(propertyAmenity));
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        // Act
        PropertyResponse result = propertyService.removeAmenity(propertyId, "WIFI", landlordId);

        // Assert
        assertNotNull(result);
        verify(propertyAmenityRepository).delete(propertyAmenity);
    }

    @Test
    void removeAmenity_InvalidAmenityName_ThrowsIllegalStateException() {
        // Arrange
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        // Act & Assert
        assertThrows(IllegalStateException.class, 
                () -> propertyService.removeAmenity(propertyId, "INVALID", landlordId));
    }

    @Test
    void removeAmenity_AmenityNotFound_ThrowsIllegalStateException() {
        // Arrange
        Amenity amenity = new Amenity();
        amenity.setName(AmenityName.WIFI);

        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        when(amenityRepository.findByName(AmenityName.WIFI)).thenReturn(Optional.of(amenity));
        when(propertyAmenityRepository.findByPropertyAndAmenity(property, amenity))
                .thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(IllegalStateException.class, 
                () -> propertyService.removeAmenity(propertyId, "WIFI", landlordId));
    }

    // Feature 15: getAllPropertiesByLandlordId
    @Test
    void getAllPropertiesByLandlordId_HappyPath_ReturnsList() {
        // Arrange
        List<Property> properties = Arrays.asList(property);
        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(true);
        when(propertyRepository.findByLandlordID(landlordId)).thenReturn(properties);

        // Act
        List<PropertyResponse> result = propertyService.getAllPropertiesByLandlordId(landlordId);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    void getAllPropertiesByLandlordId_NotLandlord_ThrowsIllegalStateException() {
        // Arrange
        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(false);

        // Act & Assert
        assertThrows(IllegalStateException.class, 
                () -> propertyService.getAllPropertiesByLandlordId(landlordId));
    }
}

