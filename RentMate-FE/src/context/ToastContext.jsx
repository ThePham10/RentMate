import React, { createContext, useContext, useState, useCallback } from 'react';
import ToastContainer from '../components/common/Toast';

const ToastContext = createContext(null);

/**
 * Generate a unique ID for each toast
 */
let toastId = 0;
const generateId = () => `toast-${++toastId}`;

/**
 * Toast Provider - wraps the app to provide toast functionality
 */
export const ToastProvider = ({ children, position = 'top-right' }) => {
  const [toasts, setToasts] = useState([]);

  // Debug: log when ToastProvider mounts/unmounts
  React.useEffect(() => {
    console.log('🍞 ToastProvider MOUNTED');
    return () => console.log('🍞 ToastProvider UNMOUNTING');
  }, []);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setToasts([]);
  }, []);

  /**
   * Show a toast notification
   * @param {Object} options - Toast options
   * @param {string} options.type - 'error' | 'success' | 'warning' | 'info'
   * @param {string} options.title - Toast title (optional)
   * @param {string} options.message - Toast message
   * @param {number} options.duration - Auto-dismiss duration in ms (0 = no auto-dismiss)
   */
  const showToast = useCallback(({ type = 'info', title, message, duration = 5000 }) => {
    console.log('🍞 Toast called:', { type, title, message });
    const id = generateId();
    const newToast = { id, type, title, message, duration };
    setToasts((prev) => {
      console.log('🍞 Current toasts:', prev.length, '-> Adding new toast');
      return [...prev, newToast];
    });
    return id;
  }, []);

  // Convenience methods
  const toast = {
    show: showToast,
    error: (message, title = 'Error') =>
      showToast({ type: 'error', title, message }),
    success: (message, title = 'Success') =>
      showToast({ type: 'success', title, message }),
    warning: (message, title = 'Warning') =>
      showToast({ type: 'warning', title, message }),
    info: (message, title = 'Info') =>
      showToast({ type: 'info', title, message }),
    dismiss,
    dismissAll,
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} position={position} />
    </ToastContext.Provider>
  );
};

/**
 * Hook to use toast notifications
 * @returns {Object} Toast methods: show, error, success, warning, info, dismiss, dismissAll
 */
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export default ToastProvider;
