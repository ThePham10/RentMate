import httpClient from './httpClient';
import { API_ENDPOINTS } from '../utils/constants';

export const notificationService = {
  /**
   * Fetch all notifications for the current user
   */
  getNotifications: async () => {
    
    return httpClient.get(`${API_ENDPOINTS.NOTIFICATION}/`);
  },

  /**
   * Mark a specific notification as read
   * @param {number} notificationId - The ID of the notification to mark as read
   */
  markAsRead: async (notificationId) => {
    return httpClient.put(`${API_ENDPOINTS.NOTIFICATION}/${notificationId}`);
  },

  /**
   * Create a new notification
   * 
   */
  createNotification: async () => {
    httpClient.post();
  }
};

export default notificationService;
