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
  }
};

export default propertyService;