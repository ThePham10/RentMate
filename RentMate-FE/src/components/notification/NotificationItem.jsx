import React from 'react';

/**
 * Format time to relative time (e.g., "2 minutes", "4 days")
 */
const formatRelativeTime = (dateString) => {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);
  
  if (diffInSeconds < 60) {
    return 'Just now';
  }
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''}`;
  }
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours > 1 ? 's' : ''}`;
  }
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) {
    return `${diffInDays} day${diffInDays > 1 ? 's' : ''}`;
  }
  
  const diffInMonths = Math.floor(diffInDays / 30);
  return `${diffInMonths} month${diffInMonths > 1 ? 's' : ''}`;
};

/**
 * Notification event types from backend
 */
const NOTIFICATION_EVENTS = {
  LEASE_CREATE: 'LEASE_CREATE',
  LEASE_ACTIVE: 'LEASE_ACTIVE',
  LEASE_INACTIVE: 'LEASE_INACTIVE',
  PAYMENT_PAID: 'PAYMENT_PAID',
  PAYMENT_DUE_DATE: 'PAYMENT_DUE_DATE',
  PAYMENT_OVERDUE: 'PAYMENT_OVERDUE',
  MAINTENANCE_PENDING: 'MAINTENANCE_PENDING',
  MAINTENANCE_DONE: 'MAINTENANCE_DONE'
};

/**
 * Get icon and styling based on notification event type
 */
const getNotificationStyle = (eventName) => {
  const eventKey = eventName?.name || eventName;
  
  switch (eventKey) {
    case NOTIFICATION_EVENTS.PAYMENT_PAID:
      return {
        icon: (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
        bgColor: 'bg-green-100',
        iconColor: 'text-green-600',
        label: 'Payment Received'
      };
    case NOTIFICATION_EVENTS.PAYMENT_DUE_DATE:
      return {
        icon: (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
        bgColor: 'bg-yellow-100',
        iconColor: 'text-yellow-600',
        label: 'Payment Due Soon'
      };
    case NOTIFICATION_EVENTS.PAYMENT_OVERDUE:
      return {
        icon: (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        ),
        bgColor: 'bg-red-100',
        iconColor: 'text-red-600',
        label: 'Payment Overdue'
      };
    case NOTIFICATION_EVENTS.LEASE_CREATE:
    case NOTIFICATION_EVENTS.LEASE_ACTIVE:
      return {
        icon: (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        ),
        bgColor: 'bg-blue-100',
        iconColor: 'text-blue-600',
        label: eventKey === NOTIFICATION_EVENTS.LEASE_CREATE ? 'New Lease' : 'Lease Activated'
      };
    case NOTIFICATION_EVENTS.LEASE_INACTIVE:
      return {
        icon: (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
        bgColor: 'bg-orange-100',
        iconColor: 'text-orange-600',
        label: 'Lease Expiring'
      };
    case NOTIFICATION_EVENTS.MAINTENANCE_PENDING:
      return {
        icon: (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        ),
        bgColor: 'bg-purple-100',
        iconColor: 'text-purple-600',
        label: 'Maintenance Request'
      };
    case NOTIFICATION_EVENTS.MAINTENANCE_DONE:
      return {
        icon: (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        ),
        bgColor: 'bg-green-100',
        iconColor: 'text-green-600',
        label: 'Maintenance Completed'
      };
    default:
      return {
        icon: (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        ),
        bgColor: 'bg-gray-100',
        iconColor: 'text-gray-600',
        label: 'Notification'
      };
  }
};

const NotificationItem = ({ notification, onClick }) => {
  // Handle both backend response formats
  const { 
    id,
    event,           // Backend sends event object with { id, name }
    description,     // Backend field name
    message,         // Alternative field name
    createdAt, 
    status,          // Backend uses status: 'READ' | 'UNREAD'
    isRead           // Alternative field name
  } = notification;

  // Get event name from event object or directly
  const eventName = event?.name || event;
  const notificationMessage = description || message;
  const isNotificationRead = status === 'READ' || isRead;
  
  const { icon, bgColor, iconColor, label } = getNotificationStyle(eventName);

  return (
    <div 
      className={`flex items-start gap-3 p-3 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100 last:border-b-0 ${
        !isNotificationRead ? 'bg-purple-50/50' : ''
      }`}
      onClick={() => onClick?.(notification)}
    >
      {/* Icon */}
      <div className="flex-shrink-0">
        <div className={`w-10 h-10 rounded-full ${bgColor} flex items-center justify-center ${iconColor}`}>
          {icon}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 truncate">
          {label}
        </p>
        <p className="text-sm text-gray-600 line-clamp-2">
          {notificationMessage}
        </p>
      </div>

      {/* Time */}
      <div className="flex-shrink-0 text-xs text-gray-400">
        {formatRelativeTime(createdAt)}
      </div>

      {/* Unread indicator */}
      {!isNotificationRead && (
        <div className="flex-shrink-0">
          <div className="w-2 h-2 rounded-full bg-purple-600"></div>
        </div>
      )}
    </div>
  );
};

export default NotificationItem;
