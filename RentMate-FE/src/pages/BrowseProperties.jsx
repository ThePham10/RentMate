import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import Button from '../components/common/Button';
import AppLayout from '../components/common/AppLayout';
import propertyService from '../services/propertyService';
import { getStatusColor, getStatusLabel, getTypeLabel, formatPrice } from '../utils/constants';
import { formatAddress, parseAddress } from '../utils/addressHelper';
import PropertyFilters from '../components/common/PropertyFilters';

const BrowseProperties = () => {
  const navigate = useNavigate();

  const { user } = useAuth();
  const toast = useToast();
  const [properties, setProperties] = useState([]);
  const [filteredProperties, setFilteredProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  // Unified filter state
  const [filters, setFilters] = useState({
    searchTerm: '',
    propertyType: 'ALL',
    availability: 'ALL',
    minPrice: '',
    maxPrice: '',
  });

  // Fetch properties on mount
  useEffect(() => {
    fetchProperties();
  }, []);

  // Apply filters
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

  // Handle filter change from PropertyFilters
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
    });
  };

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Page Title */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Browse Properties</h1>
          <p className="text-gray-600 mt-2">Find your perfect rental home</p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col gap-2">
          {/* Ẩn Availability cho tenant */}
          <PropertyFilters filters={filters} onFilterChange={handleFilterChange} hideAvailability />
          {/* Filter tags and clear button */}
          <div className="flex flex-wrap items-center gap-2 mb-2">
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
            {filters.availability !== 'ALL' && (
              <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                {filters.availability === 'NOT_RENTED' ? 'Available Now' : 'Rented'}
                <button onClick={() => handleFilterChange('availability', 'ALL')} className="ml-1 text-purple-400 hover:text-purple-700">×</button>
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
            {(filters.searchTerm || filters.propertyType !== 'ALL' || filters.availability !== 'ALL' || filters.minPrice || filters.maxPrice) && (
              <button
                onClick={clearFilters}
                className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm hover:bg-gray-200 ml-2"
              >
                Clear all filters
              </button>
            )}
            <div className="flex gap-2 ml-auto">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600'}`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600'}`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
          <div className="text-sm text-gray-600 mb-2">{filteredProperties.length} properties found</div>
        </div>

        {/* Properties Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm">
            <p className="text-gray-500">No properties available</p>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            {filteredProperties.map((property) => {
              const coverImage = property.imageUrls?.[0] || property.images?.[0]?.url || null;
              const addressComponents = property.address
                ? parseAddress(property.address)
                : {
                    streetNumber: property.streetNumber || '',
                    streetName: property.streetName || '',
                    ward: property.ward || '',
                    district: property.district || '',
                    city: property.city || ''
                  };
              const displayAddress = formatAddress(addressComponents) || property.city || '';
              return (
                <div 
                  key={property.id} 
                  className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-all duration-200 hover:scale-[1.02] cursor-pointer"
                  onClick={() => navigate(`/properties/${property.id}`)}
                >
                  {/* Property Image */}
                  <div className="relative h-48 bg-gray-100 flex items-center justify-center overflow-hidden">
                    {coverImage && (
                      <img
                        src={coverImage}
                        alt={property.title || 'Property cover'}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.classList.add('hidden');
                          const placeholder = e.currentTarget.parentElement?.querySelector('[data-image-placeholder]');
                          if (placeholder) {
                            placeholder.classList.remove('hidden');
                          }
                        }}
                      />
                    )}
                    <div
                      data-image-placeholder
                      className={`flex flex-col items-center justify-center text-gray-400 ${coverImage ? 'hidden' : ''}`}
                    >
                      <svg className="w-12 h-12 mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M3 14l4-4 3 3 4-4 7 7" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M14 7h.01" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span className="text-sm">No images yet</span>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(property.status)}`}>
                        {getStatusLabel(property.status)}
                      </span>
                    </div>
                  </div>

                  {/* Property Details */}
                  <div className="p-5">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
                      {property.title}
                    </h3>
                  
                  <div className="flex items-center text-sm text-gray-600 mb-3">
                    <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {displayAddress}
                  </div>

                  <p className="text-sm text-gray-500 mb-1">
                    {property.description || 'No description available'}
                  </p>
                  <p className="text-xs text-gray-500 mb-3">Type: {getTypeLabel(property.type)}</p>

                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-2xl font-bold text-purple-600">
                          {formatPrice(property.price)}
                        </span>
                        <span className="text-gray-600 text-sm">/month</span>
                      </div>
                      <Button 
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/properties/${property.id}`);
                        }}
                        variant="outline"
                        size="sm"
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default BrowseProperties;