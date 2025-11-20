import React from 'react';
import { PROPERTY_TYPE_OPTIONS } from '../../utils/constants';

const PropertyFilters = ({ filters, onFilterChange, hideAvailability }) => {
    const handleChange = (e) => {
        const { name, value } = e.target;
        onFilterChange(name, value);
    };

    return (
        <div className="bg-white rounded-lg shadow-sm p-4 mb-2">
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                {/* 1. Type */}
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
                {/*  Availability/Status  */}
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
                {/* 3. Min Price */}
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
                {/* 4. Max Price */}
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
                {/* 5. Search Term */}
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
        </div>
    );
};

export default PropertyFilters;
