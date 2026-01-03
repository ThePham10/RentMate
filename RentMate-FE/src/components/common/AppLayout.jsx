
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import Button from './Button';
import Logo from './Logo';
import { getUserRoleLabel } from '../../utils/constants';
import { NotificationPanel } from '../notification';
import notificationService from '../../services/notificationService';

const AppLayout = ({ children, showTabs = false }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const userRoleLabel = getUserRoleLabel(user);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch unread notification count
  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await notificationService.getUnreadCount();
      setUnreadCount(response?.count || 0);
    } catch (err) {
      console.error('Failed to fetch unread count:', err);
    }
  }, []);

  // Fetch unread count on mount and periodically
  useEffect(() => {
    if (user) {
      fetchUnreadCount();
      // Poll every 30 seconds for new notifications
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [user, fetchUnreadCount]);

  // Handle unread count update from panel
  const handleUnreadCountChange = (count) => {
    setUnreadCount(count);
  };

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };


  // Determine user role for navigation
  const isPropertyManager = user?.roles?.includes('ROLE_PROPERTY_MANAGER');
  const isLandlord = user?.roles?.includes('ROLE_LANDLORD');
  const isTenant = user?.roles?.includes('ROLE_TENANT');

  // Determine which tabs to show based on role
  // Priority: If user has multiple roles, show based on this order: Manager > Landlord > Tenant
  let tabs = [];
  if (isPropertyManager && !isLandlord) {
    // Pure Property Manager
    tabs = [
      { name: 'Dashboard', path: '/manager/dashboard' },
      { name: 'Managed Properties', path: '/property-management' },
      { name: 'Payment', path: '/payment' },
      { name: 'Maintenance', path: '/maintenance' },
      { name: 'Message', path: '/message' },
    ];
  } else if (isLandlord) {
    // Landlord (with or without manager role)
    tabs = [
      { name: 'Dashboard', path: '/landlord/dashboard' },
      { name: 'Property Management', path: '/property-management' },
      { name: 'Payment', path: '/payment' },
      { name: 'Maintenance', path: '/maintenance' },
      { name: 'Message', path: '/message' },
    ];
  } else if (isTenant) {
    // Tenant
    tabs = [
      { name: 'My lease', path: '/my-lease' },
      { name: 'Browse Property', path: '/browse-properties' },
      { name: 'Payment', path: '/payment' },
      { name: 'Maintenance', path: '/maintenance' },
      { name: 'Message', path: '/message' },
    ];
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            {/* Left Side - Logo and Tabs */}
            <div className="flex items-center space-x-8">
              {/* Logo */}
              <div
                className="flex items-center space-x-3 cursor-pointer flex-shrink-0"
                onClick={() => {
                  if (isPropertyManager && !isLandlord) {
                    navigate('/manager/dashboard');
                  } else if (isLandlord) {
                    navigate('/landlord/dashboard');
                  } else {
                    navigate('/browse-properties');
                  }
                }}
              >
                <Logo size={40} showText={true} />
              </div>

              {/* Navigation Tabs */}
              <div className="hidden lg:flex items-center space-x-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.path}
                    onClick={() => navigate(tab.path)}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${isActive(tab.path)
                      ? 'bg-purple-600 text-white'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`}
                  >
                    {tab.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Side */}
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <div className="relative">
                <button 
                  onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                  className="relative p-2 text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500 rounded-lg"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  {/* Dynamic notification badge */}
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] text-xs font-bold text-white bg-red-500 rounded-full px-1">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notification Panel */}
                <NotificationPanel 
                  isOpen={isNotificationOpen}
                  onClose={() => setIsNotificationOpen(false)}
                  onUnreadCountChange={handleUnreadCountChange}
                  onNotificationClick={(notification) => {
                    setIsNotificationOpen(false);
                    // Navigate based on notification event type
                    const eventName = notification.event?.name || notification.event;
                    if (eventName?.includes('PAYMENT')) {
                      navigate('/payment');
                    } else if (eventName?.includes('MAINTENANCE')) {
                      navigate('/maintenance');
                    } else if (eventName?.includes('LEASE')) {
                      if (isTenant) {
                        navigate('/my-lease');
                      } else {
                        navigate('/property-management');
                      }
                    }
                  }}
                />
              </div>

              {/* User Menu */}
              <div className="flex items-center space-x-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-semibold text-gray-900">
                    {user?.fullName || user?.firstName || user?.email || 'User'}
                  </p>
                  <p className="text-xs text-purple-600">{userRoleLabel}</p>
                </div>

                {/* ✅ Avatar Button - Show image if exists, otherwise show initial */}
                <button
                  onClick={() => navigate('/profile')}
                  className="w-10 h-10 rounded-full overflow-hidden shadow-lg hover:shadow-xl transition-all cursor-pointer bg-gradient-to-br from-purple-600 to-purple-800"
                  title={`${user?.fullName || user?.email} - ${userRoleLabel}`}
                >
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.fullName || 'User'}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        console.log('Avatar failed to load, showing fallback');
                        // If image fails, hide it and show fallback
                        e.target.style.display = 'none';
                        const fallback = e.target.nextElementSibling;
                        if (fallback) fallback.style.display = 'flex';
                      }}
                    />
                  ) : null}

                  {/* Fallback: Show initial letter */}
                  <div
                    className="w-full h-full flex items-center justify-center text-white font-bold"
                    style={{ display: user?.avatarUrl ? 'none' : 'flex' }}
                  >
                    {(user?.fullName || user?.firstName || user?.email || 'U')[0].toUpperCase()}
                  </div>
                </button>
              </div>

              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <svg className="w-5 h-5 sm:mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      {children}
    </div>
  );
};

export default AppLayout;