package com.rentmate.core.mapbox;

import org.springframework.web.client.RestTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.HashMap;

@Service
@RequiredArgsConstructor
@Slf4j
public class MapboxService {
    
    private final MapboxConfig mapboxConfig;
    private final RestTemplate restTemplate;
    
    // Vietnam approximate bounds for coordinate validation
    private static final double VIETNAM_MIN_LAT = 8.0;
    private static final double VIETNAM_MAX_LAT = 23.5;
    private static final double VIETNAM_MIN_LON = 102.0;
    private static final double VIETNAM_MAX_LON = 110.0;
    
    // Minimum relevance score for strict validation (0.0 to 1.0)
    private static final double MIN_RELEVANCE_SCORE = 0.7;
    
    /**
     * Geocode an address to get coordinates
     * @param address The address string to geocode
     * @return Map containing latitude and longitude, or null if not found
     */
    public Map<String, Double> geocodeAddress(String address) {
        try {
            // URL encode the address properly - replace + with %20 for spaces
            String encodedAddress = URLEncoder.encode(address, StandardCharsets.UTF_8)
                .replace("+", "%20");
            String url = String.format(
                "https://api.mapbox.com/geocoding/v5/mapbox.places/%s.json?country=VN&types=address&limit=1&access_token=%s",
                encodedAddress,
                mapboxConfig.getAccessToken()
            );
            
            @SuppressWarnings("unchecked")
            ResponseEntity<Map<String, Object>> response = restTemplate.getForEntity(url, 
                (Class<Map<String, Object>>) (Class<?>) Map.class);
            
            Map<String, Object> body = response.getBody();
            if (body != null && body.containsKey("features")) {
                @SuppressWarnings("unchecked")
                java.util.List<Map<String, Object>> features = 
                    (java.util.List<Map<String, Object>>) body.get("features");
                
                if (features != null && !features.isEmpty()) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> geometry = 
                        (Map<String, Object>) features.get(0).get("geometry");
                    
                    if (geometry != null && geometry.containsKey("coordinates")) {
                        @SuppressWarnings("unchecked")
                        java.util.List<Double> coordinates = 
                            (java.util.List<Double>) geometry.get("coordinates");
                        
                        if (coordinates != null && coordinates.size() >= 2) {
                            Map<String, Double> result = new HashMap<>();
                            result.put("longitude", coordinates.get(0));
                            result.put("latitude", coordinates.get(1));
                            return result;
                        }
                    }
                }
            }
        } catch (Exception e) {
            log.error("Error geocoding address: {}", address, e);
        }
        
        return null;
    }
    
    /**
     * Validate and geocode an address using Mapbox API with comprehensive validation
     * @param address The address string to validate and geocode
     * @param strictValidation If true, requires high relevance score and complete data
     * @return Map containing validated address, city, and coordinates, or null if validation fails
     * @throws IllegalStateException if address validation fails
     */
    public Map<String, Object> validateAndGeocodeAddress(String address, boolean strictValidation) {
        try {
            // URL encode the address properly for the path segment
            // Replace spaces with %20, commas with %2C, etc.
            // This must match exactly: 1014%20Pham%20Van%20Dong%2C%20Hiep%20Binh%20Chanh...
            String encodedAddress = URLEncoder.encode(address, StandardCharsets.UTF_8)
                .replace("+", "%20");  // URLEncoder uses + for spaces, but we need %20
            
            log.debug("Original address: '{}'", address);
            log.debug("Encoded address: '{}'", encodedAddress);
            
            // Construct URL exactly as Mapbox expects: address in path, params in query
            // Format: https://api.mapbox.com/geocoding/v5/mapbox.places/{encoded_address}.json?country=VN&types=address&limit=1&access_token={token}
            String urlString = String.format(
                "https://api.mapbox.com/geocoding/v5/mapbox.places/%s.json?country=VN&types=address&limit=1&access_token=%s",
                encodedAddress,
                mapboxConfig.getAccessToken()
            );
            
            log.debug("Complete Mapbox URL: {}", urlString.replace(mapboxConfig.getAccessToken(), "***"));
            
            // Use URI.create to prevent RestTemplate from re-encoding
            URI uri = URI.create(urlString);
            
            @SuppressWarnings("unchecked")
            ResponseEntity<Map<String, Object>> response = restTemplate.getForEntity(uri, 
                (Class<Map<String, Object>>) (Class<?>) Map.class);
            
            Map<String, Object> body = response.getBody();
            log.debug("Mapbox response status: {}", response.getStatusCode());
            log.debug("Mapbox response body keys: {}", body != null ? body.keySet() : "null");
            
            // Log full response if no features found for debugging
            if (body == null) {
                log.error("Mapbox returned null response body");
                throw new IllegalStateException("Mapbox API returned null response. Please check your access token and network connection.");
            }
            
            if (!body.containsKey("features")) {
                log.error("Mapbox response does not contain 'features' key. Full response: {}", body);
                throw new IllegalStateException("Invalid response from Mapbox API. Please try again.");
            }
            
            if (body != null && body.containsKey("features")) {
                @SuppressWarnings("unchecked")
                java.util.List<Map<String, Object>> features = 
                    (java.util.List<Map<String, Object>>) body.get("features");
                
                if (features == null || features.isEmpty()) {
                    log.warn("No features found in Mapbox response for address: {}", address);
                    throw new IllegalStateException("Address not found in Mapbox. Please provide a valid address in Vietnam.");
                }
                
                log.debug("Found {} feature(s) in Mapbox response", features.size());
                
                Map<String, Object> feature = features.get(0);
                
                @SuppressWarnings("unchecked")
                Map<String, Object> properties = 
                    (Map<String, Object>) feature.get("properties");
                
                @SuppressWarnings("unchecked")
                Map<String, Object> geometry = 
                    (Map<String, Object>) feature.get("geometry");
                
                @SuppressWarnings("unchecked")
                java.util.List<Map<String, Object>> context = 
                    (java.util.List<Map<String, Object>>) feature.get("context");
                
                @SuppressWarnings("unchecked")
                java.util.List<String> placeTypes = 
                    (java.util.List<String>) feature.get("place_type");
                
                // 1. Check relevance score - relevance is at feature level, not in properties
                Double relevance = extractRelevance(feature);
                log.debug("Mapbox response for address '{}': relevance={}, placeTypes={}", address, relevance, placeTypes);
                
                if (strictValidation && (relevance == null || relevance < MIN_RELEVANCE_SCORE)) {
                    throw new IllegalStateException(
                        String.format("Address match quality too low (relevance: %.2f). Please provide a more specific address. " +
                                     "The address should be in format: '{streetNumber} {streetName}, {ward}, {district}, {city}, Vietnam'.", 
                        relevance != null ? relevance : 0.0)
                    );
                }
                
                // 2. Check place type - must be a specific address location
                if (!isValidAddressType(placeTypes)) {
                    throw new IllegalStateException("Address must be a specific location (street, building, or neighborhood), not a general area.");
                }
                
                // 3. Check country - must be in Vietnam
                if (!isInVietnam(context)) {
                    throw new IllegalStateException("Address must be located in Vietnam.");
                }
                
                // 4. Extract and validate coordinates
                java.util.List<Double> coordinates = extractCoordinates(geometry);
                if (coordinates == null || coordinates.size() < 2) {
                    throw new IllegalStateException("Could not determine location coordinates from Mapbox.");
                }
                
                // 5. Validate coordinates are within Vietnam bounds
                if (!isWithinVietnamBounds(coordinates)) {
                    throw new IllegalStateException("Location coordinates are outside Vietnam boundaries.");
                }
                
                // 6. Build result
                Map<String, Object> result = new HashMap<>();
                
                // Get place name (full address) - place_name is at feature level according to Mapbox API
                String placeName = null;
                
                // Try feature level first (this is where it is in the actual response)
                if (feature.containsKey("place_name")) {
                    Object placeNameObj = feature.get("place_name");
                    if (placeNameObj != null) {
                        placeName = placeNameObj.toString();
                        log.debug("Extracted place_name from feature level: {}", placeName);
                    }
                }
                
                // Fallback to properties level
                if ((placeName == null || placeName.isBlank()) && properties != null) {
                    if (properties.containsKey("place_name")) {
                        placeName = properties.get("place_name").toString();
                        log.debug("Extracted place_name from properties: {}", placeName);
                    } else if (properties.containsKey("matching_place_name")) {
                        placeName = properties.get("matching_place_name").toString();
                        log.debug("Extracted matching_place_name from properties: {}", placeName);
                    }
                }
                
                if (placeName == null || placeName.isBlank()) {
                    log.error("Could not extract place_name from Mapbox response. " +
                             "Feature keys: {}, Properties keys: {}, Feature content: {}", 
                        feature.keySet(), 
                        properties != null ? properties.keySet() : "null",
                        feature);
                    if (strictValidation) {
                        throw new IllegalStateException("Incomplete address data from Mapbox - could not extract place name. " +
                                                       "Please check the address format: '{streetNumber} {streetName}, {ward}, {district}, {city}, Vietnam'");
                    }
                    placeName = address; // Fallback to original address
                }
                result.put("address", placeName);
                
                // Extract city from context
                String city = extractCityFromContext(context);
                if (city != null) {
                    result.put("city", city);
                }
                
                // Set coordinates
                result.put("longitude", coordinates.get(0));
                result.put("latitude", coordinates.get(1));
                
                // Additional metadata
                if (relevance != null) {
                    result.put("relevance", relevance);
                }
                if (placeTypes != null) {
                    result.put("placeTypes", placeTypes);
                }
                
                // 7. Final completeness check for strict validation
                if (strictValidation && (!result.containsKey("address") || !result.containsKey("latitude"))) {
                    throw new IllegalStateException("Incomplete address data from Mapbox.");
                }
                
                return result;
            } else {
                throw new IllegalStateException("Address not found in Mapbox. Please provide a valid address in Vietnam.");
            }
        } catch (IllegalStateException e) {
            // Re-throw validation exceptions
            throw e;
        } catch (Exception e) {
            log.error("Error validating address: {}", address, e);
            throw new IllegalStateException("Failed to validate address with Mapbox: " + e.getMessage());
        }
    }
    
    /**
     * Validate and geocode an address using Mapbox API (default: strict validation)
     * @param address The address string to validate and geocode
     * @return Map containing validated address, city, and coordinates
     * @throws IllegalStateException if address validation fails
     */
    public Map<String, Object> validateAndGeocodeAddress(String address) {
        return validateAndGeocodeAddress(address, true);
    }
    
    // Helper methods for validation
    
    /**
     * Extract relevance score from feature object
     * Relevance is at the feature level, not in properties
     */
    private Double extractRelevance(Map<String, Object> feature) {
        if (feature != null && feature.containsKey("relevance")) {
            Object relevanceObj = feature.get("relevance");
            if (relevanceObj instanceof Number) {
                return ((Number) relevanceObj).doubleValue();
            }
        }
        return null;
    }
    
    private boolean isValidAddressType(java.util.List<String> placeTypes) {
        if (placeTypes == null || placeTypes.isEmpty()) {
            return false;
        }
        // Valid types: address, poi (point of interest), place, neighborhood
        return placeTypes.contains("address") || 
               placeTypes.contains("poi") || 
               placeTypes.contains("place") ||
               placeTypes.contains("neighborhood");
    }
    
    private boolean isInVietnam(java.util.List<Map<String, Object>> context) {
        if (context == null) {
            return false;
        }
        for (Map<String, Object> item : context) {
            if (item.containsKey("id")) {
                String id = item.get("id").toString();
                if (id.startsWith("country.")) {
                    String countryCode = item.containsKey("short_code") 
                        ? item.get("short_code").toString() 
                        : "";
                    return "VN".equalsIgnoreCase(countryCode);
                }
            }
        }
        return false;
    }
    
    private boolean isWithinVietnamBounds(java.util.List<Double> coordinates) {
        if (coordinates == null || coordinates.size() < 2) {
            return false;
        }
        double lat = coordinates.get(1);
        double lon = coordinates.get(0);
        return lat >= VIETNAM_MIN_LAT && lat <= VIETNAM_MAX_LAT && 
               lon >= VIETNAM_MIN_LON && lon <= VIETNAM_MAX_LON;
    }
    
    private java.util.List<Double> extractCoordinates(Map<String, Object> geometry) {
        if (geometry != null && geometry.containsKey("coordinates")) {
            @SuppressWarnings("unchecked")
            java.util.List<Double> coordinates = 
                (java.util.List<Double>) geometry.get("coordinates");
            return coordinates;
        }
        return null;
    }
    
    private String extractPlaceName(Map<String, Object> properties) {
        if (properties != null && properties.containsKey("place_name")) {
            return properties.get("place_name").toString();
        }
        return null;
    }
    
    /**
     * Extract city name from Mapbox context array
     */
    private String extractCityFromContext(java.util.List<Map<String, Object>> context) {
        if (context == null) {
            return null;
        }
        
        for (Map<String, Object> item : context) {
            if (item.containsKey("id")) {
                String id = item.get("id").toString();
                // Mapbox uses specific prefixes: place, district, region, etc.
                // For city, we look for "place" with type "city" or "district"
                if (id.startsWith("place.") || id.startsWith("district.")) {
                    if (item.containsKey("text")) {
                        return item.get("text").toString();
                    }
                }
            }
        }
        
        // Fallback: look for any place with text
        for (Map<String, Object> item : context) {
            if (item.containsKey("text")) {
                String id = item.get("id").toString();
                if (id.startsWith("place.") || id.startsWith("district.")) {
                    return item.get("text").toString();
                }
            }
        }
        
        return null;
    }
    
    /**
     * Validate and normalize an address using Mapbox API (legacy method for backward compatibility)
     * @param address The address to validate
     * @return Normalized address string, or original address if validation fails
     */
    public String validateAddress(String address) {
        try {
            Map<String, Object> result = validateAndGeocodeAddress(address, false);
            if (result != null && result.containsKey("address")) {
                return result.get("address").toString();
            }
        } catch (Exception e) {
            log.warn("Address validation failed, returning original address: {}", address, e);
        }
        return address;
    }
}

