package com.rentmate.modules.property.acceptance;

import com.rentmate.modules.property.controller.PropertyController;
import com.rentmate.modules.property.dto.PropertyResponse;
import com.rentmate.modules.property.api.PropertyService;
import com.rentmate.modules.user.api.ProfileService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.UUID;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class PropertyControllerAcceptanceIT {

    @Mock
    private PropertyService propertyService;

    @Mock
    private ProfileService profileService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        PropertyController controller = new PropertyController(propertyService, profileService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller).build();
    }

    @Test
    void shouldExposePublicPropertyCatalogue() throws Exception {
        PropertyResponse districtOneLoft = samplePropertyResponse("District 1 Loft", "Ho Chi Minh City");
        PropertyResponse hanoiStudio = samplePropertyResponse("West Lake Studio", "Ha Noi");

        when(propertyService.getAllProperties()).thenReturn(List.of(districtOneLoft, hanoiStudio));

        mockMvc.perform(get("/api/property/all-properties"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].title", is("District 1 Loft")))
                .andExpect(jsonPath("$[1].city", is("Ha Noi")));
    }

    @Test
    void shouldAllowFetchingPropertyByIdentifier() throws Exception {
        UUID propertyId = UUID.randomUUID();
        PropertyResponse response = samplePropertyResponse("Skyline Penthouse", "Ho Chi Minh City");
        response.setId(propertyId);

        when(propertyService.getPropertyById(propertyId)).thenReturn(response);

        mockMvc.perform(get("/api/property/properties/{propertyId}", propertyId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(propertyId.toString())))
                .andExpect(jsonPath("$.title", is("Skyline Penthouse")));
    }

    private PropertyResponse samplePropertyResponse(String title, String city) {
        PropertyResponse response = new PropertyResponse();
        response.setId(UUID.randomUUID());
        response.setTitle(title);
        response.setCity(city);
        response.setDescription("Pet-friendly unit with rooftop garden");
        response.setPrice(15000000L);
        response.setAmenities(List.of("WIFI", "PARKING"));
        response.setImageUrls(List.of("https://cdn.rentmate.dev/property.jpg"));
        return response;
    }
}
