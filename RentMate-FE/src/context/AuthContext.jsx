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
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      try {
        
        if (authService.isAuthenticated()) {
          const userData = authService.getUser();
          
          if (userData) {
            setUser(userData);
            setIsAuthenticated(true);
          } else {
            
            try {
              const currentUser = await authService.getCurrentUser();
              if (currentUser) {
                setUser(currentUser);
                setIsAuthenticated(true);
              } else {
                authService.logout();
              }
            } catch (error) {
              console.error('Failed to fetch current user:', error);
              await authService.logout();
            }
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (credentials) => {
    setIsLoading(true);
    try {
      const response = await authService.login(credentials);
      const userData = authService.getUser();
      
      if (userData) {
        setUser(userData);
        setIsAuthenticated(true);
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
      
      if (user) {
        setUser(user);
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
    setUser(null);
    setIsAuthenticated(false);
  };

  const updateUser = (userData) => {
    try {
      if (!userData || typeof userData !== 'object') {
        console.error('Invalid user data provided to updateUser:', userData);
        return;
      }
      
      const updatedUser = { ...user, ...userData };
      saveUserToStorage(updatedUser);
      setUser(updatedUser);
      
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const value = {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    updateUser
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};