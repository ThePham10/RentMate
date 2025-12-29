import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import AppLayout from '../../components/common/AppLayout';
import Button from '../../components/common/Button';
import propertyService from '../../services/propertyService';
import { formatPrice, getStatusColor, getStatusLabel, PROPERTY_TYPE_OPTIONS } from '../../utils/constants';

const TenantPropertySearch = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const toast = useToast();

    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchParams, setSearchParams] = useState({
        latitude: 10.8231, // Default: Ho Chi Minh City
        longitude: 106.6297,
        radiusKm: 10,
        city: '',
        minPrice: '',
        maxPrice: '',
        propertyType: ''
    });
    const [useCurrentLocation, setUseCurrentLocation] = useState(false);

    // Fetch properties on mount with default params
    useEffect(() => {
        handleSearch();
    }, []);

    // Get user's current location
    const getCurrentLocation = () => {
        if (!navigator.geolocation) {
            toast.error('Geolocation is not supported by your browser');
            return;
        }

        setLoading(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setSearchParams(prev => ({
                    ...prev,
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                }));
                setUseCurrentLocation(true);
                toast.success('Location updated to your current position');
                setLoading(false);
            },
            (error) => {
                console.error('Error getting location:', error);
                toast.error('Failed to get your location. Using default location.');
                setLoading(false);
            }
        );
    };

    const handleSearch = async () => {
        try {
            setLoading(true);

            // Build search params
            const params = {
                latitude: searchParams.latitude,
                longitude: searchParams.longitude,
                radiusKm: searchParams.radiusKm || 10
            };

            // Add optional filters
            if (searchParams.city) params.city = searchParams.city;
            if (searchParams.minPrice) params.minPrice = parseInt(searchParams.minPrice);
            if (searchParams.maxPrice) params.maxPrice = parseInt(searchParams.maxPrice);
            if (searchParams.propertyType) params.propertyType = searchParams.propertyType;

            const results = await propertyService.searchPropertiesOnMap(params);
            setProperties(Array.isArray(results) ? results : []);

            if (results.length === 0) {
                toast.info('No properties found in this area. Try expanding your search radius.');
            }
        } catch (error) {
            console.error('Failed to search properties:', error);
            toast.error('Failed to search properties');
            setProperties([]);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (field, value) => {
        setSearchParams(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const resetFilters = () => {
        setSearchParams({
            latitude: 10.8231,
            longitude: 106.6297,
            radiusKm: 10,
            city: '',
            minPrice: '',
            maxPrice: '',
            propertyType: ''
        });
        setUseCurrentLocation(false);
    };

    const viewPropertyDetail = (propertyId) => {
        navigate(`/properties/${propertyId}`);
    };

    // Filter only available properties (NOT_RENTED)
    const availableProperties = properties.filter(p => p.status === 'NOT_RENTED');

    return (
        <AppLayout>
            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Properties Near You</h1>
                    <p className="text-gray-600">Search for available properties based on location and preferences</p>
                </div>

                {/* Search Filters */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Search Filters</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {/* Location */}
                        <div className="lg:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Search Location
                            </label>
                            <div className="flex gap-2">
                                <div className="flex-1">
                                    <input
                                        type="number"
                                        step="0.0001"
                                        placeholder="Latitude"
                                        value={searchParams.latitude}
                                        onChange={(e) => handleInputChange('latitude', parseFloat(e.target.value) || 0)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    />
                                </div>
                                <div className="flex-1">
                                    <input
                                        type="number"
                                        step="0.0001"
                                        placeholder="Longitude"
                                        value={searchParams.longitude}
                                        onChange={(e) => handleInputChange('longitude', parseFloat(e.target.value) || 0)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    />
                                </div>
                                <Button
                                    onClick={getCurrentLocation}
                                    variant="outline"
                                    className="whitespace-nowrap"
                                >
                                    📍 Use My Location
                                </Button>
                            </div>
                            {useCurrentLocation && (
                                <p className="text-xs text-green-600 mt-1">Using your current location</p>
                            )}
                        </div>

                        {/* Radius */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Search Radius (km)
                            </label>
                            <input
                                type="number"
                                min="1"
                                max="100"
                                placeholder="10"
                                value={searchParams.radiusKm}
                                onChange={(e) => handleInputChange('radiusKm', parseInt(e.target.value) || 10)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                        </div>

                        {/* City */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                City (Optional)
                            </label>
                            <input
                                type="text"
                                placeholder="e.g., Ho Chi Minh City"
                                value={searchParams.city}
                                onChange={(e) => handleInputChange('city', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                        </div>

                        {/* Property Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Property Type
                            </label>
                            <select
                                value={searchParams.propertyType}
                                onChange={(e) => handleInputChange('propertyType', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            >
                                <option value="">All Types</option>
                                {PROPERTY_TYPE_OPTIONS.map(option => (
                                    <option key={option.value} value={option.value}>
                                        {option.icon} {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Min Price */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Min Price (VND)
                            </label>
                            <input
                                type="number"
                                placeholder="e.g., 3000000"
                                value={searchParams.minPrice}
                                onChange={(e) => handleInputChange('minPrice', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                        </div>

                        {/* Max Price */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Max Price (VND)
                            </label>
                            <input
                                type="number"
                                placeholder="e.g., 10000000"
                                value={searchParams.maxPrice}
                                onChange={(e) => handleInputChange('maxPrice', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 mt-6">
                        <Button onClick={handleSearch} disabled={loading} className="flex-1">
                            {loading ? 'Searching...' : '🔍 Search Properties'}
                        </Button>
                        <Button onClick={resetFilters} variant="outline">
                            Reset Filters
                        </Button>
                    </div>
                </div>

                {/* Results */}
                <div className="mb-4">
                    <h2 className="text-xl font-semibold text-gray-900">
                        {availableProperties.length} Available {availableProperties.length === 1 ? 'Property' : 'Properties'} Found
                    </h2>
                </div>

                {/* Properties Grid */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
                        <p className="text-gray-500 mt-4">Searching properties...</p>
                    </div>
                ) : availableProperties.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-lg shadow-sm">
                        <svg
                            className="w-16 h-16 text-gray-400 mx-auto mb-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                            />
                        </svg>
                        <p className="text-gray-500 text-lg">No available properties found</p>
                        <p className="text-gray-400 text-sm mt-2">Try adjusting your search filters or expanding the search radius</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {availableProperties.map((property) => {
                            const coverImage = property.imageUrls?.[0] || property.images?.[0]?.url || null;

                            return (
                                <div
                                    key={property.id}
                                    onClick={() => viewPropertyDetail(property.id)}
                                    className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-all duration-200 hover:-translate-y-1 cursor-pointer"
                                >
                                    {/* Cover Image */}
                                    <div className="relative h-48 bg-gray-100 flex items-center justify-center overflow-hidden">
                                        {coverImage ? (
                                            <img
                                                src={coverImage}
                                                alt={property.title || 'Property'}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    e.currentTarget.style.display = 'none';
                                                }}
                                            />
                                        ) : (
                                            <div className="flex flex-col items-center justify-center text-gray-400">
                                                <svg className="w-12 h-12 mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                                    <path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" strokeLinecap="round" strokeLinejoin="round" />
                                                    <path d="M3 14l4-4 3 3 4-4 7 7" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                                <span className="text-sm">No image</span>
                                            </div>
                                        )}

                                        {/* Status Badge */}
                                        <div className="absolute top-3 right-3">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(property.status)}`}>
                                                {getStatusLabel(property.status)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Property Info */}
                                    <div className="p-4">
                                        <h3 className="font-semibold text-lg text-gray-900 mb-2 line-clamp-1">
                                            {property.title}
                                        </h3>

                                        <div className="flex items-center text-gray-600 text-sm mb-3">
                                            <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                            <span className="line-clamp-1">{property.city || property.address || 'Location not specified'}</span>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <span className="text-2xl font-bold text-purple-600">
                                                {formatPrice(property.price)}
                                            </span>
                                            <span className="text-sm text-gray-500">/month</span>
                                        </div>

                                        {/* Property Type & Amenities */}
                                        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                                            {property.type && (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                                    {property.type === 'HOUSE' ? '🏠 House' : '🏢 Apartment'}
                                                </span>
                                            )}
                                            {property.amenities && property.amenities.length > 0 && (
                                                <span className="text-xs text-gray-500">
                                                    {property.amenities.length} amenities
                                                </span>
                                            )}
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

export default TenantPropertySearch;
