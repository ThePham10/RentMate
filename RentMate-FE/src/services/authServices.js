import httpClient from './httpClient';
import { API_ENDPOINTS } from '../utils/constants';
import profileService from './profileService';
import { setToken, getToken, removeToken, setUser, getUser, removeUser, setUserID, getUserID, removeUserID } from '../utils/storage';

export const authService = {
  login: async (credentials) => {
    try {
      console.log('Login request:', { email: credentials.email });
      
      const response = await httpClient.post(API_ENDPOINTS.LOGIN, {
        email: credentials.email,
        password: credentials.password
      });
      
      console.log('Login response:', response);
      
      
      const data = response.data || response;
      
      if (data.accessToken) {
        setToken(data.accessToken);
        console.log('Token saved');
        
        try {
          const userProfile = await authService.getCurrentUser();
          if (userProfile) {
            setUser(userProfile);
            const userId = await authService.fetchUserID(userProfile);
            setUserID(userId);

            console.log('User profile loaded:', userProfile);
          }
        } catch (profileError) {
          console.error('Failed to load user profile:', profileError);
        }
      }
      
      return data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  register: async (userData) => {
    try {
      console.log('Register request:', {
        fullName: userData.fullName,
        email: userData.email,
        roleName: userData.role
      });
      
      const response = await httpClient.post(API_ENDPOINTS.REGISTER, {
        fullName: userData.fullName,
        email: userData.email,
        password: userData.password,
        roleName: userData.role
      });
      
      console.log('Register response:', response);
      
      
      const data = response.data || response;
      return data;
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  },

  logout: async () => {
    try {
      await httpClient.post(API_ENDPOINTS.LOGOUT);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      removeToken();
      removeUser();
      removeUserID();
      console.log('Logged out');
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await httpClient.get(API_ENDPOINTS.ME);
      const data = response.data || response;
      
      if (data) {
        setUser(data);
        const userId = await authService.fetchUserID(data);
        setUserID(userId);
      }
      return data;
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  },

  fetchUserID: async (user) => {
    try {
      const curUser = await profileService.searchUserByEmail(user.email);
      return curUser?.userId || null;
    } catch (error) {
      console.error('Error fetching userID:', error);
      return null;
    }
  },

  isAuthenticated: () => {
    return !!getToken();
  },

  getUser: () => {
    return getUser();
  },

  getUserID: () => {
    return getUserID();
  },

  getToken: () => {
    return getToken();
  }
};

export default authService;