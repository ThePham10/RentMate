import httpClient from './httpClient';
import { API_ENDPOINTS } from '../utils/constants';
import { setToken, getToken, removeToken, setUser, getUser, removeUser } from '../utils/storage';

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
      console.log('Logged out');
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await httpClient.get(API_ENDPOINTS.ME);
      const data = response.data || response;
      
      if (data) {
        setUser(data);
      }
      return data;
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  },

  isAuthenticated: () => {
    return !!getToken();
  },

  getUser: () => {
    return getUser();
  },

  getToken: () => {
    return getToken();
  }
};

export default authService;