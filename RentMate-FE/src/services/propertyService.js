import httpClient from './httpClient';
import { API_ENDPOINTS } from '../utils/constants';

export const propertyService = {
  async createProperty(propertyData) {
    const response = await httpClient.post(`${API_ENDPOINTS.PROPERTY}`, propertyData);
    return response;
  },

  async getAllProperties() {
    const response = await httpClient.get(`${API_ENDPOINTS.PROPERTY}/all-properties`);
    return response;
  },

  async getPropertyById(propertyId) {
    try {
      return await httpClient.get(`${API_ENDPOINTS.PROPERTY}/properties/${propertyId}`);
    } catch (error) {
      console.warn('Primary property detail endpoint failed, falling back to legacy path.', error);
      return httpClient.get(`${API_ENDPOINTS.PROPERTY}/properties/id=${propertyId}`);
    }
  },

  async getMyProperties() {
    return httpClient.get(`${API_ENDPOINTS.PROPERTY}/my-properties`);
  },

  async getPropertiesByType(typeName) {
    const response = await httpClient.get(`${API_ENDPOINTS.PROPERTY}/type/${typeName}`);
    return response;
  },

  async getPropertiesByStatus(statusName) {
    const response = await httpClient.get(`${API_ENDPOINTS.PROPERTY}/status/${statusName}`);
    return response;
  },

  async getPropertiesByCity(city) {
    const response = await httpClient.get(`${API_ENDPOINTS.PROPERTY}/all-properties/${city}`);
    return response;
  },

  async updateProperty(propertyId, propertyData) {
    const response = await httpClient.put(`${API_ENDPOINTS.PROPERTY}/${propertyId}`, propertyData);
    return response;
  },

  async deleteProperty(propertyId) {
    const response = await httpClient.delete(`${API_ENDPOINTS.PROPERTY}/${propertyId}`);
    return response;
  },

  async uploadPropertyImages(propertyId, files) {
    // files should be an array of File objects
    const formData = new FormData();

    // Backend expects "files" as the parameter name for multiple files
    files.forEach((file, index) => {
      formData.append('files', file);
      console.log(`Added file ${index + 1}/${files.length}: ${file.name} (${file.size} bytes)`);
    });

    console.log(`Uploading ${files.length} files to /api/property/${propertyId}/images`);
    const response = await httpClient.post(
      `${API_ENDPOINTS.PROPERTY}/${propertyId}/images`,
      formData
    );
    console.log('Upload response:', response);
    return response;
  },

  async updatePropertyImage(propertyId, imageId, file) {

    const formData = new FormData();

    formData.append('file', file);

    const response = await httpClient.put(
      `${API_ENDPOINTS.PROPERTY}/${propertyId}/images/${imageId}`,
      formData
    );
    return response;
  },

  async deletePropertyImage(propertyId, imageId) {
    const response = await httpClient.delete(
      `${API_ENDPOINTS.PROPERTY}/${propertyId}/images/${imageId}`
    );
    return response;
  },

  async addPropertyAmenity(propertyId, amenityName) {
    const response = await httpClient.post(
      `${API_ENDPOINTS.PROPERTY}/${propertyId}/amenities/${amenityName}`,
      {}
    );
    return response;
  },

  async removePropertyAmenity(propertyId, amenityName) {
    const response = await httpClient.delete(
      `${API_ENDPOINTS.PROPERTY}/${propertyId}/amenities/${amenityName}`
    );
    return response;
  },

  // Assign property manager to a property
  async assignPropertyManager(propertyId, managerId) {
    const response = await httpClient.put(
      `${API_ENDPOINTS.PROPERTY}/${propertyId}/manager/${managerId}`
    );
    return response;
  },

  // Get all properties owned by the current landlord
  async getMyLandlordProperties() {
    const response = await httpClient.get(
      `${API_ENDPOINTS.PROPERTY}/my-landlord-properties`
    );
    return response;
  },

  // Get all properties managed by the current manager
  async getMyManagerProperties() {
    const response = await httpClient.get(
      `${API_ENDPOINTS.PROPERTY}/my-manager-properties`
    );
    return response;
  },

  // Get all rented properties owned by the current landlord
  async getMyLandlordRentedProperties() {
    const response = await httpClient.get(
      `${API_ENDPOINTS.PROPERTY}/my-landlord-rented-properties`
    );
    return response;
  },

  // Get all rented properties managed by the current manager
  async getMyManagerRentedProperties() {
    const response = await httpClient.get(
      `${API_ENDPOINTS.PROPERTY}/my-manager-rented-properties`
    );
    return response;
  },

  // Search properties on map with distance-based filtering
  async searchPropertiesOnMap(params) {
    // params: { latitude, longitude, radiusKm, city, minPrice, maxPrice, propertyType }
    const queryParams = new URLSearchParams();

    // Required parameters
    if (params.latitude !== undefined) queryParams.append('latitude', params.latitude);
    if (params.longitude !== undefined) queryParams.append('longitude', params.longitude);

    // Optional parameters
    if (params.radiusKm !== undefined) queryParams.append('radiusKm', params.radiusKm);
    if (params.city) queryParams.append('city', params.city);
    if (params.minPrice !== undefined) queryParams.append('minPrice', params.minPrice);
    if (params.maxPrice !== undefined) queryParams.append('maxPrice', params.maxPrice);
    if (params.propertyType) queryParams.append('propertyType', params.propertyType);

    const response = await httpClient.get(
      `${API_ENDPOINTS.PROPERTY}/map/search?${queryParams.toString()}`
    );
    return response;
  }
};

export default propertyService;