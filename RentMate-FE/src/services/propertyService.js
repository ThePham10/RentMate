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
    const response = await httpClient.get(`${API_ENDPOINTS.PROPERTY}/properties/id=${propertyId}`);
    return response;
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
    // file should be a single File object
    const formData = new FormData();
    
    // Backend expects "file" as the parameter name for single file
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
  }
};

export default propertyService;