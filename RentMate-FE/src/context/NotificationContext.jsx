/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import notificationService from '../services/notificationService';
import { useAuth } from './AuthContext';

const NotificationContext = createContext();

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  // const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Fetch all notifications from the API
   */
  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated || !user) return;
    
    setLoading(true);
    setError(null);
    try {
      // Fetch all notifications instead of just unread
      const data = await notificationService.getNotifications();
      const notificationList = Array.isArray(data) ? data : [];
      setNotifications(notificationList);
      // setUnreadCount(notificationList.filter(n => n.status === 'UNREAD').length);
    } catch (err) {
      console.error('[NotificationContext] Failed to fetch notifications:', err);
      setError('Failed to load notifications');
      setNotifications([]);
      // setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  /**
   * Fetch only the unread count (lighter API call) - commented out
   */
  // const fetchUnreadCount = useCallback(async () => {
  //   if (!isAuthenticated || !user) return;
  //   
  //   try {
  //     const count = await notificationService.getUnreadCount();
  //     // getUnreadCount returns the count directly as a number
  //     setUnreadCount(typeof count === 'number' ? count : 0);
  //   } catch (err) {
  //     console.error('[NotificationContext] Failed to fetch unread count:', err);
  //   }
  // }, [isAuthenticated, user]);

  /**
   * Mark a single notification as read - commented out
   */
  // const markAsRead = useCallback(async (notificationId) => {
  //   try {
  //     await notificationService.markAsRead(notificationId);
  //     // Remove from local state
  //     setNotifications(prev => prev.filter(n => n.id !== notificationId));
  //     setUnreadCount(prev => Math.max(0, prev - 1));
  //     return true;
  //   } catch (err) {
  //     console.error('[NotificationContext] Failed to mark notification as read:', err);
  //     return false;
  //   }
  // }, []);

  /**
   * Mark all notifications as read - commented out
   */
  // const markAllAsRead = useCallback(async () => {
  //   try {
  //     await notificationService.markAllAsRead();
  //     setNotifications([]);
  //     setUnreadCount(0);
  //     return true;
  //   } catch (err) {
  //     console.error('[NotificationContext] Failed to mark all as read:', err);
  //     return false;
  //   }
  // }, []);

  /**
   * Refresh notifications (can be called from any component)
   */
  const refresh = useCallback(() => {
    return fetchNotifications();
  }, [fetchNotifications]);

  // Fetch notifications on mount and when user changes
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchNotifications();
      
      // Poll every 30 seconds for new notifications
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    } else {
      // Clear notifications when user logs out
      setNotifications([]);
      // setUnreadCount(0);
    }
  }, [isAuthenticated, user, fetchNotifications]);

  const value = {
    notifications,
    // unreadCount,
    loading,
    error,
    fetchNotifications,
    // fetchUnreadCount,
    // markAsRead,
    // markAllAsRead,
    refresh,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationContext;
