import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import Button from '../components/common/Button';
import AppLayout from '../components/common/AppLayout';
import propertyService from '../services/propertyService';
import { formatPrice } from '../utils/constants';
import PropertyFilters from '../components/common/PropertyFilters';
import { PropertyList } from '../components/property';

const BrowseProperties = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [properties, setProperties] = useState([]);
  const [filteredProperties, setFilteredProperties] = useState([]);
  const [loading, setLoading] = useState(true);


  // Unified filter state - includes both normal and map search fields
  const [filters, setFilters] = useState({
    // Normal search
    searchTerm: '',
    propertyType: 'ALL',
    availability: 'ALL',
    minPrice: '',
    maxPrice: '',
    // Map search
    latitude: 10.8231,
    longitude: 106.6297,
    radiusKm: 10,
    city: '',
  });

  // Fetch properties on mount
  useEffect(() => {
    fetchProperties();
  }, []);

  // Apply filters when properties or filters change
  useEffect(() => {
    applyFilters();
  }, [properties, filters]);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const allData = await propertyService.getAllProperties();
      setProperties(allData || []);
    } catch (error) {
      console.error('Failed to fetch properties:', error);
      toast.error('Failed to load properties. Please try again.');
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...properties];

    const isTenant = user && user.roles && user.roles.includes('ROLE_TENANT');
    if (isTenant) {
      filtered = filtered.filter(prop => prop.status === 'NOT_RENTED');
    }

    // Type
    if (filters.propertyType !== 'ALL') {
      filtered = filtered.filter(prop =>
        (prop.type || '').toUpperCase() === filters.propertyType.toUpperCase()
      );
    }

    // Price Range
    if (filters.minPrice) {
      filtered = filtered.filter(prop => prop.price >= parseInt(filters.minPrice));
    }
    if (filters.maxPrice) {
      filtered = filtered.filter(prop => prop.price <= parseInt(filters.maxPrice));
    }

    // Search (title, address, city)
    if (filters.searchTerm.trim()) {
      const term = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(prop =>
        prop.title?.toLowerCase().includes(term) ||
        prop.address?.toLowerCase().includes(term) ||
        prop.city?.toLowerCase().includes(term)
      );
    }

    setFilteredProperties(filtered);
  };

  // Handle filter change
  const handleFilterChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      searchTerm: '',
      propertyType: 'ALL',
      availability: 'ALL',
      minPrice: '',
      maxPrice: '',
      latitude: 10.8231,
      longitude: 106.6297,
      radiusKm: 10,
      city: '',
    });
    // Reload all properties from server
    fetchProperties();
  };

  // Get user's current location
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFilters(prev => ({
          ...prev,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        }));
        toast.success('Location updated!');
        setLoading(false);
      },
      (error) => {
        console.error('Error getting location:', error);
        toast.error('Failed to get your location');
        setLoading(false);
      }
    );
  };

  // Handle map search
  const handleMapSearch = async () => {
    try {
      setLoading(true);

      const params = {
        latitude: filters.latitude,
        longitude: filters.longitude,
        radiusKm: filters.radiusKm || 10
      };

      if (filters.city) params.city = filters.city;
      if (filters.minPrice) params.minPrice = parseInt(filters.minPrice);
      if (filters.maxPrice) params.maxPrice = parseInt(filters.maxPrice);
      if (filters.propertyType && filters.propertyType !== 'ALL') {
        params.propertyType = filters.propertyType;
      }

      const results = await propertyService.searchPropertiesOnMap(params);
      const allResults = Array.isArray(results) ? results : [];

      // Filter for tenants
      const isTenant = user && user.roles && user.roles.includes('ROLE_TENANT');
      const filtered = isTenant
        ? allResults.filter(prop => prop.status === 'NOT_RENTED')
        : allResults;

      setProperties(filtered);
      setFilteredProperties(filtered);

      if (filtered.length === 0) {
        toast.info('No properties found. Try expanding your search radius.');
      } else {
        toast.success(`Found ${filtered.length} properties`);
      }
    } catch (error) {
      console.error('Failed to search properties:', error);
      toast.error('Failed to search properties');
      setProperties([]);
      setFilteredProperties([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Page Title */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Browse Properties</h1>
          <p className="text-gray-600 mt-2">Find your perfect rental home</p>
        </div>

        {/* Unified Search and Filters */}
        <PropertyFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          hideAvailability={true}
          onUseLocation={getCurrentLocation}
          onMapSearch={handleMapSearch}
          loading={loading}
        />

        {/* Filter tags and view mode */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {filters.searchTerm && (
            <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
              Search: {filters.searchTerm}
              <button onClick={() => handleFilterChange('searchTerm', '')} className="ml-1 text-purple-400 hover:text-purple-700">×</button>
            </span>
          )}
          {filters.propertyType !== 'ALL' && (
            <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
              Type: {filters.propertyType}
              <button onClick={() => handleFilterChange('propertyType', 'ALL')} className="ml-1 text-purple-400 hover:text-purple-700">×</button>
            </span>
          )}
          {filters.minPrice && (
            <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
              Min: {formatPrice(parseInt(filters.minPrice))}
              <button onClick={() => handleFilterChange('minPrice', '')} className="ml-1 text-purple-400 hover:text-purple-700">×</button>
            </span>
          )}
          {filters.maxPrice && (
            <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
              Max: {formatPrice(parseInt(filters.maxPrice))}
              <button onClick={() => handleFilterChange('maxPrice', '')} className="ml-1 text-purple-400 hover:text-purple-700">×</button>
            </span>
          )}

          {/* Show Clear button if ANY filter is active (including map search) */}
          {(
            filters.searchTerm ||
            filters.propertyType !== 'ALL' ||
            filters.minPrice ||
            filters.maxPrice ||
            filters.city ||
            filters.latitude !== 10.8231 ||
            filters.longitude !== 106.6297 ||
            filters.radiusKm !== 10
          ) && (
              <button
                onClick={clearFilters}
                className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm hover:bg-gray-200 ml-2"
              >
                 Clear all filters
              </button>
            )}
        </div>

        {/* Results Count */}
        <div className="text-sm text-gray-600 mb-4">
          {filteredProperties.length} properties found
        </div>

        {/* Properties Grid */}
        <PropertyList
          properties={filteredProperties}
          loading={loading}
          onPropertyClick={(propertyId) => navigate(`/properties/${propertyId}`)}
          showActions={false}
          emptyMessage="No properties available"
        />
      </div>
    </AppLayout>
  );
};

export default BrowseProperties;