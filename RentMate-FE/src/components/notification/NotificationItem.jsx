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

const NotificationItem = ({ notification, onClick }) => {
  const { 
    id,
    senderName, 
    senderAvatar, 
    message, 
    createdAt, 
    isRead,
    type 
  } = notification;

  const isSystemNotification = type === 'SYSTEM' || !senderName || senderName === 'SYSTEM';
  const displayName = isSystemNotification ? 'SYSTEM' : senderName;

  return (
    <div 
      className={`flex items-start gap-3 p-3 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100 last:border-b-0 ${
        !isRead ? 'bg-purple-50/50' : ''
      }`}
      onClick={() => onClick?.(notification)}
    >
      {/* Avatar */}
      <div className="flex-shrink-0">
        {isSystemNotification ? (
          <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
            <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </div>
        ) : (
          <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-purple-600 to-purple-800">
            {senderAvatar ? (
              <img 
                src={senderAvatar} 
                alt={displayName} 
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextElementSibling.style.display = 'flex';
                }}
              />
            ) : null}
            <div 
              className="w-full h-full flex items-center justify-center text-white font-semibold text-sm"
              style={{ display: senderAvatar ? 'none' : 'flex' }}
            >
              {displayName?.[0]?.toUpperCase() || 'U'}
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 truncate">
          {displayName}
        </p>
        <p className="text-sm text-gray-600 line-clamp-2">
          {message}
        </p>
      </div>

      {/* Time */}
      <div className="flex-shrink-0 text-xs text-gray-400">
        {formatRelativeTime(createdAt)}
      </div>

      {/* Unread indicator */}
      {!isRead && (
        <div className="flex-shrink-0">
          <div className="w-2 h-2 rounded-full bg-purple-600"></div>
        </div>
      )}
    </div>
  );
};

export default NotificationItem;
