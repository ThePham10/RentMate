import React from 'react';
import PropertyCard from './PropertyCard';

/**
 * PropertyList - Displays a grid of property cards
 * 
 * @param {Array} properties - Array of property objects
 * @param {boolean} loading - Loading state
 * @param {Function} onPropertyClick - Handler when property card is clicked
 * @param {Function} onEdit - Handler for edit action (optional)
 * @param {Function} onDelete - Handler for delete action (optional)
 * @param {Function} onAssignManager - Handler for assign manager action (optional, landlord only)
 * @param {boolean} showActions - Show edit/delete buttons on cards
 * @param {string} emptyMessage - Message to show when no properties
 */
const PropertyList = ({
    properties = [],
    loading = false,
    onPropertyClick,
    onEdit,
    onDelete,
    onAssignManager,
    showActions = false,
    emptyMessage = 'No properties found'
}) => {
    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                <span className="ml-3 text-gray-600">Loading properties...</span>
            </div>
        );
    }

    if (properties.length === 0) {
        return (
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
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                </svg>
                <p className="text-gray-500 text-lg">{emptyMessage}</p>
                <p className="text-gray-400 text-sm mt-2">Try adjusting your search filters</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
                <PropertyCard
                    key={property.id}
                    property={property}
                    onClick={onPropertyClick}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onAssignManager={onAssignManager}
                    showActions={showActions}
                />
            ))}
        </div>
    );
};

export default PropertyList;
