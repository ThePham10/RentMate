import httpClient from './httpClient';
import { API_ENDPOINTS } from '../utils/constants';

export const amenityService = {
  async getAllAmenities() {
    try {
      const response = await httpClient.get(API_ENDPOINTS.AMENITIES);
      return response;
    } catch (error) {
      console.error('Get amenities error:', error);
      throw error;
    }
  }
};

export default amenityService;



