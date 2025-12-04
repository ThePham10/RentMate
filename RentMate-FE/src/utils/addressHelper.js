/**
 * Helper functions for address parsing and formatting
 * Address format: '{streetNumber} {streetName}, {ward}, {district}, {city}, Vietnam'
 * Example: '1014 Pham Van Dong, Hiep Binh Chanh, Thu Duc, Ho Chi Minh City, Vietnam'
 */

/**
 * Build a Vietnam-format address string from components
 */
export const buildVietnamAddress = (components) => {
  const { streetNumber, streetName, ward, district, city } = components;
  
  if (!streetName || !ward || !district || !city) {
    throw new Error('streetName, ward, district, and city are required');
  }
  
  const street = streetNumber && streetNumber.trim() 
    ? `${streetNumber.trim()} ${streetName.trim()}` 
    : streetName.trim();
  return `${street}, ${ward.trim()}, ${district.trim()}, ${city.trim()}, Vietnam`;
};

/**
 * Parse address string into components
 * @param {string} address - Full address string
 * @returns {Object} Address components
 */
export const parseAddress = (address) => {
  if (!address) {
    return {
      streetNumber: '',
      streetName: '',
      ward: '',
      district: '',
      city: ''
    };
  }

  // Remove "Vietnam" suffix if present
  let cleanAddress = address.replace(/,?\s*Vietnam\s*$/i, '').trim();
  
  // Split by commas
  const parts = cleanAddress.split(',').map(p => p.trim()).filter(p => p);
  
  if (parts.length < 4) {
    // If format is not standard, try to extract what we can
    return {
      streetNumber: '',
      streetName: parts[0] || '',
      ward: parts[1] || '',
      district: parts[2] || '',
      city: parts[3] || ''
    };
  }

  // Last part is city
  const city = parts[parts.length - 1] || '';
  // Second to last is district
  const district = parts[parts.length - 2] || '';
  // Third to last is ward
  const ward = parts[parts.length - 3] || '';
  // Everything before ward is street (streetNumber + streetName)
  const streetParts = parts.slice(0, parts.length - 3).join(', ').trim();
  
  // Try to extract street number (first number in street)
  const streetNumberMatch = streetParts.match(/^(\d+[A-Za-z]?)\s+(.+)$/);
  let streetNumber = '';
  let streetName = streetParts;
  
  if (streetNumberMatch) {
    streetNumber = streetNumberMatch[1];
    streetName = streetNumberMatch[2];
  } else {
    // Check if starts with number
    const numberMatch = streetParts.match(/^(\d+)/);
    if (numberMatch) {
      streetNumber = numberMatch[1];
      streetName = streetParts.substring(numberMatch[0].length).trim();
    } else {
      streetName = streetParts;
    }
  }

  return {
    streetNumber: streetNumber || '',
    streetName: streetName || '',
    ward: ward || '',
    district: district || '',
    city: city || ''
  };
};

/**
 * Format address components into full address string
 * @param {Object} addressComponents - Address components
 * @returns {string} Formatted address
 */
export const formatAddress = ({ streetNumber, streetName, ward, district, city }) => {
  const parts = [];
  
  // Build street part
  const streetPart = [streetNumber, streetName].filter(Boolean).join(' ').trim();
  if (streetPart) parts.push(streetPart);
  
  // Add ward, district, city
  if (ward) parts.push(ward);
  if (district) parts.push(district);
  if (city) parts.push(city);
  
  // Add Vietnam suffix
  if (parts.length > 0) {
    parts.push('Vietnam');
  }
  
  return parts.join(', ');
};

/**
 * Validate address components
 * @param {Object} addressComponents - Address components
 * @returns {Object} Validation result with isValid and errors
 */
export const validateAddress = ({ streetName, ward, district, city }) => {
  const errors = {};
  
  if (!streetName || streetName.trim() === '') {
    errors.streetName = 'Street name is required';
  }
  
  if (!ward || ward.trim() === '') {
    errors.ward = 'Ward is required';
  }
  
  if (!district || district.trim() === '') {
    errors.district = 'District is required';
  }
  
  if (!city || city.trim() === '') {
    errors.city = 'City is required';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};


