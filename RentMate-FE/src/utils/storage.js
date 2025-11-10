const TOKEN_KEY = 'auth_token';
const USER_KEY = 'user_data';

// Token methods
export const setToken = (token) => {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch (error) {
    console.error('Error saving token:', error);
  }
};

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
};

export const removeToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch (error) {
    console.error('Error removing token:', error);
  }
};


export const setUser = (userData) => {
  try {
    if (!userData || typeof userData !== 'object') {
      console.error('Invalid user data:', userData);
      return;
    }
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
  } catch (error) {
    console.error('Error saving user data:', error);
  }
};

export const getUser = () => {
  try {
    const userString = localStorage.getItem(USER_KEY);
    if (!userString || userString === 'undefined' || userString === 'null') {
      return null;
    }
    return JSON.parse(userString);
  } catch (error) {
    console.error('Error getting user data:', error);
    return null;
  }
};

export const removeUser = () => {
  try {
    localStorage.removeItem(USER_KEY);

  } catch (error) {
    console.error('Error removing user data:', error);
  }
};