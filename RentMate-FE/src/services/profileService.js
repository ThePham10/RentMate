import httpClient from './httpClient';
import { API_ENDPOINTS } from '../utils/constants';

export const profileService = {
  getProfile: async () => {
    try {
      const response = await httpClient.get(API_ENDPOINTS.ME);
      return response.data || response;
    } catch (error) {
      console.error('Get profile error:', error);
      throw error;
    }
  },

  updateProfile: async (profileData) => {
    try {
      console.log('Update profile request:', profileData);
      const response = await httpClient.put(API_ENDPOINTS.UPDATE_PROFILE, profileData);
      console.log('Update profile response:', response);
      return response.data || response;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  },

  uploadAvatar: async (file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      console.log('Uploading file:', {
        name: file.name,
        type: file.type,
        size: file.size
      });

      const response = await httpClient.post(
        API_ENDPOINTS.UPLOAD_AVATAR,
        formData
      );
      
      console.log('Upload response:', response);
      return response;
    } catch (error) {
      console.error('Upload avatar error:', error);
      throw error;
    }
  },

  deleteAccount: async () => {
    try {
      const response = await httpClient.delete(API_ENDPOINTS.DELETE_ACCOUNT);
      console.log('Delete account response:', response);
      return response.data || response;
    } catch (error) {
      console.error('Delete account error:', error);
      throw error;
    }
  },

 getPublicProfile: async (userId) => {
    try {
      const response = await httpClient.get(`${API_ENDPOINTS.PUBLIC_PROFILE}${userId}`);
      return response.data || response;
    } catch (error) {
      console.error('Get public profile error:', error);
      throw error;
    }
  },

  searchUserByEmail: async (email) => {
    try {
      const response = await httpClient.get(`${API_ENDPOINTS.PROFILE}/search?email=${encodeURIComponent(email)}`);
      return response.data || response;
    } catch (error) {
      console.error('Search user error:', error);
      throw error;
    }
  }
};


export default profileService;