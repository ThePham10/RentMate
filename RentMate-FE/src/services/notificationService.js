import httpClient from './httpClient';
import { API_ENDPOINTS } from '../utils/constants';
import { getUserID } from '../utils/storage';

export const notificationService = {
  /**
   * Fetch all notifications for the current user
   * @returns {Promise<Array>} List of all notifications
   */
  getNotifications: async () => {
    try {
      const userId = getUserID();
      return httpClient.get(`${API_ENDPOINTS.NOTIFICATION}/notifications/${userId}`);
    } catch (error) {
      console.error("[NOTIFICATION SERVICE] Failed to fetch notification: ", error);
      throw error;
    }
  },

  /**
   * Fetch only unread notifications for the current user
   * @returns {Promise<Array>} List of unread notifications
   */
  getUnreadNotifications: async () => {
    try {
      
      const notifications = await notificationService.getNotifications();
      console.log(notifications);
      return notifications.filter(n => n.status === 'UNREAD');
    } catch (error) {
      console.error("[NOTIFICATION SERVICE] Failed to fetch unread notification", error);
      throw error;
    }
  },

  /**
   * Get unread notification count for the current user
   * @returns {Promise<{count: number}>} Object containing unread count
   */
  getUnreadCount: async () => {
    try {
      const unreadNotifications = await notificationService.getUnreadNotifications();
      return unreadNotifications?.length || 0;
    } catch (error) {
      console.error("[NOTIFICATION SERVICE] Failed to fetch notification count");
      throw error;
    }

    
  },

  /**
   * Mark a specific notification as read
   * @param {string} notificationId - The UUID of the notification to mark as read
   * @returns {Promise<Object>} Updated notification
   */
  markAsRead: async (notificationId) => {
    try {
      return httpClient.put(`${API_ENDPOINTS.NOTIFICATION}/${notificationId}`, {
        status: 'READ'
      });
    } catch (error) {
      console.error("[NOTIFICATION SERVICE] Failed to mark notification as read");
      throw error;
    }

  },

  /**
   * Mark all notifications as read for the current user
   * @returns {Promise<Object>} Success message
   */
  markAllAsRead: async () => {
    try {
      const unreadNotifications = await notificationService.getUnreadNotifications();
      await Promise.all(
        unreadNotifications.map(notification => 
          notificationService.markAsRead(notification.event.id)
        )
      );
    } catch (error) {
      console.error("[NOTIFICATION SERVICE] Failed to mark all notifications as read");
      throw error;
    }

  },

  // Backend handles notification creation - commented out frontend implementation
  // /**
  //  * Create a new notification (for admin/system use)
  //  * @param {string} receiverId - The UUID of the user to receive the notification
  //  * @param {Object} notificationData - The notification data
  //  * @param {string} notificationData.event - The event type (e.g., 'PAYMENT_PAID')
  //  * @param {string} notificationData.description - The notification message
  //  * @returns {Promise<Object>} Created notification
  //  */
  // createNotification: async (receiverId, notificationData) => {
  //   try {
  //     return httpClient.post(`${API_ENDPOINTS.NOTIFICATION}/${receiverId}`, notificationData);
  //
  //   } catch (error) {
  //     console.error("[NOTIFICATION SERVICE] Failed to create notification");
  //     throw error;
  //   }
  //
  // }
};

export default notificationService;
