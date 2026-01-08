export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9090';

// Property constants
export const MAX_AMENITIES = 4;
export const MAX_PROPERTY_IMAGES = 5;
export const MIN_PROPERTY_PRICE = 1000000; // 1,000,000 VND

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
  },
  property: {
    title: {
      required: 'Property title is required',
      minLength: {
        value: 3,
        message: 'Title must be at least 3 characters'
      },
      maxLength: {
        value: 200,
        message: 'Title must not exceed 200 characters'
      }
    },
    description: {
      maxLength: {
        value: 2000,
        message: 'Description must not exceed 2000 characters'
      }
    },
    type: {
      required: 'Property type is required'
    },
    streetName: {
      required: 'Street name is required'
    },
    ward: {
      required: 'Ward is required'
    },
    district: {
      required: 'District is required'
    },
    city: {
      required: 'City is required'
    },
    price: {
      required: 'Price is required',
      min: {
        value: MIN_PROPERTY_PRICE,
        message: `Price must be at least ${MIN_PROPERTY_PRICE.toLocaleString('vi-VN')} VND`
      }
    },
    amenities: {
      max: {
        value: MAX_AMENITIES,
        message: `Maximum ${MAX_AMENITIES} amenities allowed`
      }
    }
  }
};

export const USER_ROLES = [
  { value: 'ROLE_TENANT', label: 'Tenant' },
  { value: 'ROLE_LANDLORD', label: 'Landlord' },
  { value: 'ROLE_PROPERTY_MANAGER', label: 'Property Manager' }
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
  // Auth
  LOGIN: '/api/auth/login',
  REGISTER: '/api/auth/register',
  LOGOUT: '/api/auth/logout',
  REFRESH_TOKEN: '/api/auth/refresh',
  ME: '/api/profile/my-profile',
  // Profile
  UPDATE_PASSWORD: '/api/auth/update-password',
  UPDATE_PROFILE: '/api/profile/my-profile',
  DELETE_ACCOUNT: '/api/profile/my-profile',
  UPLOAD_AVATAR: '/api/profile/my-profile/upload-avatar',
  PUBLIC_PROFILE: '/api/profile/',
  PROFILE: '/api/profile',
  // Property
  PROPERTY: '/api/property',
  AMENITIES: '/api/amenities',
  // Lease
  CREATE_LEASE: '/api/lease',
  LEASE: '/api/lease',
  LANDLORD_LEASE: '/api/lease/all-landlord-leases',
  TENANT_LEASE: '/api/lease/all-tenant-leases',
  // Payment
  PAYMENT: '/api/payment',
  PAYMENT_FROM_INVOICE: '/api/payment/from-invoice',
  LANDLORD_PAYMENT: '/api/payment/landlord',
  TENANT_PAYMENT: '/api/payment/tenant',
  INVOICE_PAYMENT: '/api/payment/invoice',
  // Invoice
  INVOICE: '/api/invoices',
  LEASE_INVOICES: '/api/invoices/lease',
  TENANT_INVOICES: '/api/invoices/tenant',
  LANDLORD_INVOICES: '/api/invoices/landlord',
  LANDLORD_INVOICE_REPORT: '/api/invoices/landlord/report',
  // Maintenance Request
  REQUEST: '/api/maintenance',
  COMPLETE_REQUEST: '/api/maintenance/complete-maintenance-request',
  TENANT_REQUESTS: '/api/maintenance/all-tenant-maintenance-requests',
  PROPERTY_REQUESTS: '/api/maintenance/all-property-maintenance-requests',
  LANDLORD_REQUESTS: '/api/maintenance/all-landlord-maintenance-requests',
  // Document
  DOCUMENT: '/api/documents',
  DOCUMENT_BY_ENTITY: '/api/documents/entity',
  // Notification
  NOTIFICATION: '/api/notification',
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

export const PROPERTY_AMENITIES = {
  WIFI: 'WIFI',
  AIR_CONDITIONING: 'AIR_CONDITIONING',
  PARKING: 'PARKING',
  GYM: 'GYM',
  POOL: 'POOL',
  ELEVATOR: 'ELEVATOR',
  SECURITY: 'SECURITY',
  FURNISHED: 'FURNISHED',
  PET_FRIENDLY: 'PET_FRIENDLY',
  BALCONY: 'BALCONY'
};

export const PROPERTY_AMENITY_OPTIONS = [
  { value: 'WIFI', label: 'WiFi', icon: '📶', description: 'High-speed wireless internet available across the home.' },
  { value: 'AIR_CONDITIONING', label: 'Air Conditioning', icon: '❄️', description: 'Efficient cooling keeps every room comfortable.' },
  { value: 'PARKING', label: 'Parking', icon: '🅿️', description: 'Reserved on-site parking space for residents or guests.' },
  { value: 'GYM', label: 'Gym', icon: '💪', description: 'Access to a fully equipped fitness center.' },
  { value: 'POOL', label: 'Pool', icon: '🏊', description: 'Shared swimming pool maintained year-round.' },
  { value: 'ELEVATOR', label: 'Elevator', icon: '🛗', description: 'Elevator access to every floor for easy mobility.' },
  { value: 'SECURITY', label: 'Security', icon: '🔒', description: '24/7 building security and controlled entry.' },
  { value: 'FURNISHED', label: 'Furnished', icon: '🛋️', description: 'Home comes with essential furniture and decor.' },
  { value: 'PET_FRIENDLY', label: 'Pet Friendly', icon: '🐾', description: 'Pets are welcome with dedicated amenities.' },
  { value: 'BALCONY', label: 'Balcony', icon: '🌆', description: 'Private balcony space with outdoor views.' }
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

// Property helper functions
export const formatPrice = (price) => {
  if (!price) return 'N/A';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price);
};

/**
 * Format date to readable string
 * @param {string|Date} date - The date to format
 * @returns {string} Formatted date string
 */
export const formatDate = (date) => {
  if (!date) return '';
  
  // Handle ISO strings with too many decimal places (e.g., from .NET backend)
  let dateString = date;
  if (typeof date === 'string') {
    // Truncate milliseconds to 3 digits if there are more
    dateString = date.replace(/(\.\d{3})\d+/, '$1');
  }
  
  const d = new Date(dateString);
  
  // Check if date is valid
  if (isNaN(d.getTime())) {
    console.warn('[formatDate] Invalid date:', date);
    return '';
  }
  
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

export const formatAddress = (property) => {
  if (!property) return '';
  if (property.address) return property.address;
  
  // Construct address from components if address is not available
  const parts = [];
  if (property.streetNumber) parts.push(property.streetNumber);
  if (property.streetName) parts.push(property.streetName);
  if (property.ward) parts.push(property.ward);
  if (property.district) parts.push(property.district);
  if (property.city) parts.push(property.city);
  
  return parts.length > 0 ? parts.join(', ') + ', Vietnam' : '';
};

export const getAmenityLabel = (amenityName) => {
  const amenity = PROPERTY_AMENITY_OPTIONS.find(opt => opt.value === amenityName);
  return amenity ? amenity.label : amenityName;
};

export const getAmenityDescription = (amenityName) => {
  const amenity = PROPERTY_AMENITY_OPTIONS.find(opt => opt.value === amenityName);
  return amenity ? amenity.description : '';
};

export const getTypeLabel = (typeName) => {
  const type = PROPERTY_TYPE_OPTIONS.find(opt => opt.value === typeName);
  return type ? type.label : typeName;
};