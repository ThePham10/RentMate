// Mock constants for testing
export const API_BASE_URL = 'http://localhost:9090';

export const formatPrice = (price) => {
    if (price === null || price === undefined) return 'N/A';
    return `${price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} ₫`;
};

export const getStatusColor = (status) => {
    switch (status) {
        case 'NOT_RENTED':
            return 'bg-green-100 text-green-800';
        case 'RENTED':
            return 'bg-blue-100 text-blue-800';
        case 'MAINTENANCE':
            return 'bg-yellow-100 text-yellow-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
};

export const getStatusLabel = (status) => {
    switch (status) {
        case 'NOT_RENTED':
            return 'Available';
        case 'RENTED':
            return 'Rented';
        case 'MAINTENANCE':
            return 'Maintenance';
        default:
            return status;
    }
};

export const getAmenityLabel = (amenity) => {
    const labels = {
        'WIFI': 'WiFi',
        'AIR_CONDITIONING': 'Air Conditioning',
        'PARKING': 'Parking',
        'SWIMMING_POOL': 'Swimming Pool',
        'GYM': 'Gym',
        'ELEVATOR': 'Elevator'
    };
    return labels[amenity] || amenity;
};

export const getAmenityDescription = (amenity) => {
    return `Description for ${amenity}`;
};

export const PROPERTY_TYPE_OPTIONS = [];
export const PROPERTY_AMENITY_OPTIONS = [];
export const API_ENDPOINTS = {
    ME: '/api/profile/me',
    PUBLIC_PROFILE: '/api/profile/',
    PROFILE: '/api/profile',
    PROPERTY: '/api/property'
};
