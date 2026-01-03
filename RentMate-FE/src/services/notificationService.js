import httpClient from './httpClient';
import { API_ENDPOINTS } from '../utils/constants';

export const notificationService = {
  /**
   * Fetch all notifications for the current user
   * @returns {Promise<Array>} List of all notifications
   */
  getNotifications: async () => {
    return httpClient.get(`${API_ENDPOINTS.NOTIFICATION}/`);
  },

  /**
   * Fetch only unread notifications for the current user
   * @returns {Promise<Array>} List of unread notifications
   */
  getUnreadNotifications: async () => {
    return httpClient.get(`${API_ENDPOINTS.NOTIFICATION}/unread`);
  },

  /**
   * Get unread notification count for the current user
   * @returns {Promise<{count: number}>} Object containing unread count
   */
  getUnreadCount: async () => {
    return httpClient.get(`${API_ENDPOINTS.NOTIFICATION}/unread/count`);
  },

  /**
   * Mark a specific notification as read
   * @param {string} notificationId - The UUID of the notification to mark as read
   * @returns {Promise<Object>} Updated notification
   */
  markAsRead: async (notificationId) => {
    return httpClient.put(`${API_ENDPOINTS.NOTIFICATION}/${notificationId}`, {
      status: 'READ'
    });
  },

  /**
   * Mark all notifications as read for the current user
   * @returns {Promise<Object>} Success message
   */
  markAllAsRead: async () => {
    return httpClient.put(`${API_ENDPOINTS.NOTIFICATION}/mark-all-read`);
  },

  /**
   * Create a new notification (for admin/system use)
   * @param {string} receiverId - The UUID of the user to receive the notification
   * @param {Object} notificationData - The notification data
   * @param {string} notificationData.event - The event type (e.g., 'PAYMENT_PAID')
   * @param {string} notificationData.description - The notification message
   * @returns {Promise<Object>} Created notification
   */
  createNotification: async (receiverId, notificationData) => {
    return httpClient.post(`${API_ENDPOINTS.NOTIFICATION}/${receiverId}`, notificationData);
  }
};

export default notificationService;
