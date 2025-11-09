import httpClient from './httpClient';
import { API_ENDPOINTS } from '../utils/constants';

export const profileService = {
  getProfile: async () => {
    try {
      const response = await httpClient.get(API_ENDPOINTS.ME);
      const data = response.data || response;
      
      if (data) {
        return data;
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
      const response = await httpClient.put(API_ENDPOINTS.UPDATE_PROFILE, profileData);
      const data = response.data || response;
      
      console.log('Update profile response:', data);
      return data;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  },

  uploadAvatar: async (file) => {
    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await httpClient.post(
        API_ENDPOINTS.UPLOAD_AVATAR,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Upload avatar error:', error);
      throw error;
    }
  },

  deleteAccount: async () => {
    try {
      const response = await httpClient.delete(API_ENDPOINTS.DELETE_ACCOUNT);
      const data = response.data || response;
      
      console.log('Delete account response:', data);
      return data;
    } catch (error) {
      console.error('Delete account error:', error);
      throw error;
    }
  }
};

export default profileService;