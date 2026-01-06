/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authServices';
import { setUser as saveUserToStorage } from '../utils/storage';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [userID, setUserID] = useState(null);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false); // For login/register operations
  const [isInitializing, setIsInitializing] = useState(true); // For initial auth check only
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const hasToken = authService.isAuthenticated();
        const userData = authService.getUser();
        const userId = authService.getUserID();
        
        if (hasToken) {
          // Validate token by fetching current user
          // This ensures the token is still valid and gets fresh user data
          try {
            const currentUser = await authService.getCurrentUser();
            if (currentUser) {
              // Token is valid, user is authenticated
              setUser(currentUser);
              setUserID(userId);
              setIsAuthenticated(true);
              console.log('[AuthContext] Token validated, user authenticated on refresh');
            } else {
              // Token exists but is invalid, clear it
              console.log('[AuthContext] Token invalid, clearing auth');
              authService.logout();
              setUserID(null);
              setUser(null);
              setIsAuthenticated(false);
            }
          } catch (error) {
            // Token validation failed (401, network error, etc.)
            console.log('[AuthContext] Token validation failed:', error);
            authService.logout();
            setUserID(null);
            setUser(null);
            setIsAuthenticated(false);
          }
        } else if (userData) {
          // No token but user data exists - clear stale data
          authService.logout();
          setUserID(null);
          setUser(null);
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        // On any error, clear auth state
        authService.logout();
        setUserID(null);
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setIsInitializing(false);
      }
    };

    initAuth();
  }, []);

  const login = async (credentials) => {
    setIsLoading(true);
    try {
      const response = await authService.login(credentials);
      // authService.login() already calls getCurrentUser() internally and sets user in storage
      // So we just need to get it from storage and update our state
      const userData = authService.getUser();
      const userId = authService.getUserID();
      
      if (userData) {
        setUser(userData);
        setUserID(userId);
        setIsAuthenticated(true);
      } else {
        // Login succeeded but couldn't get user data - clear token
        authService.logout();
        throw new Error('Failed to get user profile after login');
      }
      
      return response;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData) => {
    setIsLoading(true);
    try {
      const response = await authService.register(userData);
      const user = authService.getUser();
      const userId = authService.getUserID();
      if (user) {
        setUser(user);
        setUserID(userId);
        setIsAuthenticated(true);
      }
      
      return response;
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    await authService.logout();
    setUserID(null);
    setUser(null);
    setIsAuthenticated(false);
  };

const updateUser = (userData) => {
  if (!userData || typeof userData !== 'object') return;

  setUser(prev => {
    const updated = { ...prev, ...userData };


    if (JSON.stringify(prev) === JSON.stringify(updated)) {
      return prev;
    }

    saveUserToStorage(updated);
    return updated;
  });
};

  const value = {
    user,
    userID,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    updateUser
  };

  // Only block render during initial auth check, not during login/register
  if (isInitializing) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};