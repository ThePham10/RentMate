export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9090';

export const VALIDATION_RULES = {
  email: {
    required: 'Email is required',
    pattern: {
      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
      message: 'Invalid email address'
    }
  },
  password: {
    required: 'Password is required',
    minLength: {
      value: 8,
      message: 'Password must be at least 8 characters'
    }
  },
  fullName: {
    required: 'Full name is required',
    minLength: {
      value: 2,
      message: 'Name must be at least 2 characters'
    }
  },
  role: {
    required: 'Please select a role'
  },
  phoneNumber: {
    minLength: {
      value: 6,
      message: 'Phone number must be at least 6 digits'
    },
    maxLength: {
      value: 15,
      message: 'Phone number must not exceed 15 digits'
    },
    pattern: {
      value: /^[0-9+\-() ]*$/,
      message: 'Invalid phone number format'
    }
  }
};

export const USER_ROLES = [
  { value: 'ROLE_TENANT', label: 'Tenant' },
  { value: 'ROLE_LANDLORD', label: 'Landlord' },
  { value: 'ROLE_MANAGER', label: 'Property Manager' }
];

// Helper function to get user role label
export const getUserRoleLabel = (user) => {
  if (!user || !user.roles || user.roles.length === 0) {
    return 'User';
  }
  
  const firstRole = user.roles[0];
  const role = USER_ROLES.find(r => r.value === firstRole);
  return role ? role.label : firstRole.replace('ROLE_', '').replace('_', ' ');
};

export const API_ENDPOINTS = {
  LOGIN: '/api/auth/login',
  REGISTER: '/api/auth/register',
  LOGOUT: '/api/auth/logout',
  REFRESH_TOKEN: '/api/auth/refresh',
  ME: '/api/profile/my-profile',
  UPDATE_PASSWORD: '/api/auth/update-password',
  UPDATE_PROFILE: '/api/profile/my-profile',
  DELETE_ACCOUNT: '/api/profile/my-profile',
  UPLOAD_AVATAR: '/api/profile/my-profile/upload-avatar',
  PUBLIC_PROFILE: '/api/profile/',
  PROFILE: '/api/profile',
  PROPERTY: '/api/property'
};

export const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  USER: 'user_data',
  REFRESH_TOKEN: 'refresh_token'
};

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500
};

export const PROPERTY_TYPES = {
  HOUSE: 'HOUSE',
  APARTMENT: 'APARTMENT'
};

export const PROPERTY_TYPE_OPTIONS = [
  { value: 'HOUSE', label: 'House', icon: '🏠' },
  { value: 'APARTMENT', label: 'Apartment', icon: '🏢' }
];


export const PROPERTY_STATUS = {
  NOT_RENTED: 'NOT_RENTED',
  RENTED: 'RENTED'
};

export const PROPERTY_STATUS_OPTIONS = [
  { value: 'NOT_RENTED', label: 'Available', color: 'green' },
  { value: 'RENTED', label: 'Rented', color: 'gray' }
];

// Helper functions
export const getStatusColor = (status) => {
  switch (status) {
    case 'NOT_RENTED':
      return 'bg-green-100 text-green-800';
    case 'RENTED':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export const getStatusLabel = (status) => {
  const option = PROPERTY_STATUS_OPTIONS.find(opt => opt.value === status);
  return option ? option.label : status;
};