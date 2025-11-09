import httpClient from './httpClient';
import { API_ENDPOINTS } from '../utils/constants';
import { setUser } from '../utils/storage';

export const profileService = {
  getProfile: async () => {
    try {
      const response = await httpClient.get(API_ENDPOINTS.ME);
      const data = response.data || response;
      
      if (data) {
        setUser(data);
      }
      return data;
    } catch (error) {
      console.error('Get profile error:', error);
      throw error;
    }
  },

  updateProfile: async (profileData) => {
    try {
      console.log('Update profile request:', profileData);
      
      const response = await httpClient.put(API_ENDPOINTS.UPDATE_PROFILE, {
        fullName: profileData.fullName,
        avatarUrl: profileData.avatarUrl,
        phoneNumber: profileData.phoneNumber,
        address: profileData.address
      });
      
      console.log('Update profile response:', response);
      
      const data = response.data || response;
      
      if (data) {
        setUser(data);
      }
      
      return data;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  },

  deleteAccount: async () => {
    try {
      const response = await httpClient.delete(API_ENDPOINTS.DELETE_ACCOUNT);
      console.log('Delete account response:', response);
      return response;
    } catch (error) {
      console.error('Delete account error:', error);
      throw error;
    }
  }
};

export default profileService;
