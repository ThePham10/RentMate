import httpClient from './httpClient';

const API_BASE = '/api/property';

export const propertyService = {

  async createProperty(propertyData) {
    const response = await httpClient.post(API_BASE, propertyData);
    return response;
  },


  async getAllProperties() {
    const response = await httpClient.get(`${API_BASE}/all-properties`);
    return response;
  },


  async getPropertyById(propertyId) {
    const response = await httpClient.get(`${API_BASE}/properties/id=${propertyId}`);
    return response;
  },

  async getPropertiesByType(typeName) {
    const response = await httpClient.get(`${API_BASE}/type/${typeName}`);
    return response;
  },


  async getPropertiesByStatus(statusName) {
    const response = await httpClient.get(`${API_BASE}/status/${statusName}`);
    return response;
  },


  async getPropertiesByCity(city) {
    const response = await httpClient.get(`${API_BASE}/all-properties/${city}`);
    return response;
  },

 
  async updateProperty(propertyId, propertyData) {
    const response = await httpClient.put(`${API_BASE}/${propertyId}`, propertyData);
    return response;
  },


  async deleteProperty(propertyId) {
    const response = await httpClient.delete(`${API_BASE}/${propertyId}`);
    return response;
  }
};

export default propertyService;