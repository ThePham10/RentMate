const TOKEN_KEY = 'auth_token';
const USER_KEY = 'user_data';
const USER_ID_KEY = 'user_id';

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

// UserID methods
export const setUserID = (userID) => {
  try {
    if (userID === null || userID === undefined) {
      console.error('Invalid userID:', userID);
      return;
    }
    localStorage.setItem(USER_ID_KEY, String(userID));
  } catch (error) {
    console.error('Error saving userID:', error);
  }
};

export const getUserID = () => {
  try {
    const userID = localStorage.getItem(USER_ID_KEY);
    if (!userID || userID === 'undefined' || userID === 'null') {
      return null;
    }
    return userID;
  } catch (error) {
    console.error('Error getting userID:', error);
    return null;
  }
};

export const removeUserID = () => {
  try {
    localStorage.removeItem(USER_ID_KEY);
  } catch (error) {
    console.error('Error removing userID:', error);
  }
};