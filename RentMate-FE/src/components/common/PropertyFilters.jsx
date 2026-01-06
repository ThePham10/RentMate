import React from 'react';
import { PROPERTY_TYPE_OPTIONS } from '../../utils/constants';

const PropertyFilters = ({
    filters,
    onFilterChange,
    hideAvailability,
    onUseLocation,
    onMapSearch,
    loading = false
}) => {
    const handleChange = (e) => {
        const { name, value } = e.target;
        onFilterChange(name, value);
    };

    return (
        <div className="bg-white rounded-lg shadow-sm p-4 mb-2">
            {/* Row 1: Normal Search Fields */}
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-4">
                {/* Type */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select
                        name="propertyType"
                        value={filters.propertyType}
                        onChange={handleChange}
                        className="h-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                        <option value="ALL">All Types</option>
                        {PROPERTY_TYPE_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.icon} {opt.label}</option>
                        ))}
                    </select>
                </div>

                {/* Availability/Status */}
                {!hideAvailability && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Availability</label>
                        <select
                            name="availability"
                            value={filters.availability}
                            onChange={handleChange}
                            className="h-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        >
                            <option value="ALL">All Status</option>
                            <option value="NOT_RENTED">Available</option>
                            <option value="RENTED">Rented</option>
                        </select>
                    </div>
                )}

                {/* Min Price */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Min Price</label>
                    <input
                        type="number"
                        name="minPrice"
                        value={filters.minPrice}
                        onChange={handleChange}
                        placeholder="Min"
                        className="h-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        min="0"
                    />
                </div>

                {/* Max Price */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Max Price</label>
                    <input
                        type="number"
                        name="maxPrice"
                        value={filters.maxPrice}
                        onChange={handleChange}
                        placeholder="Max"
                        className="h-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        min="0"
                    />
                </div>

                {/* Search Term */}
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
                    <input
                        type="text"
                        name="searchTerm"
                        value={filters.searchTerm}
                        onChange={handleChange}
                        placeholder="Search by location, title, address..."
                        className="h-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                </div>
            </div>

            {/* Row 2: Map Search Fields */}
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4 pt-4 border-t border-gray-200">
                {/* Latitude */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">📍 Latitude</label>
                    <input
                        type="number"
                        step="0.0001"
                        name="latitude"
                        placeholder="10.8231"
                        value={filters.latitude}
                        onChange={handleChange}
                        className="h-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                </div>

                {/* Longitude */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">📍 Longitude</label>
                    <input
                        type="number"
                        step="0.0001"
                        name="longitude"
                        placeholder="106.6297"
                        value={filters.longitude}
                        onChange={handleChange}
                        className="h-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                </div>

                {/* Use Location Button */}
                <div className="flex items-end">
                    <button
                        type="button"
                        onClick={onUseLocation}
                        className="h-10 w-full px-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium whitespace-nowrap"
                    >
                        📍 Use My Location
                    </button>
                </div>

                {/* Radius */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Radius (km)</label>
                    <input
                        type="number"
                        name="radiusKm"
                        min="1"
                        max="100"
                        placeholder="10"
                        value={filters.radiusKm}
                        onChange={handleChange}
                        className="h-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                </div>

                {/* City */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                    <input
                        type="text"
                        name="city"
                        placeholder="e.g., Ho Chi Minh City"
                        value={filters.city || ''}
                        onChange={handleChange}
                        className="h-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                </div>

                {/* Map Search Button */}
                <div className="flex items-end">
                    <button
                        type="button"
                        onClick={onMapSearch}
                        disabled={loading}
                        className="h-10 w-full px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm"
                    >
                        {loading ? 'Searching...' : '🗺️ Search by Map'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PropertyFilters;
