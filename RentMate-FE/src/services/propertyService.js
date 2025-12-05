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

  async getPropertiesByLandlordId(landlordId) {
    if (!landlordId) return [];

    try {
      const allProperties = await httpClient.get(`${API_ENDPOINTS.PROPERTY}/all-properties`);
      if (!Array.isArray(allProperties)) {
        return [];
      }

      const normalizedId = String(landlordId).toLowerCase();
      return allProperties.filter((property) => {
        const landlordMatch = property.landlordID && String(property.landlordID).toLowerCase() === normalizedId;
        const managerMatch = property.managerID && String(property.managerID).toLowerCase() === normalizedId;
        return landlordMatch || managerMatch;
      });
    } catch (error) {
      console.error('Failed to fetch landlord properties:', error);
      return [];
    }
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
  }
};

export default propertyService;