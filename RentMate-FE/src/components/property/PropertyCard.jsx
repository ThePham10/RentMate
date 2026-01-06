import React from 'react';
import { formatPrice, getStatusColor, getStatusLabel } from '../../utils/constants';
import { formatAddress, parseAddress } from '../../utils/addressHelper';

/**
 * PropertyCard - Reusable property card component
 * 
 * @param {Object} property - Property data
 * @param {Function} onClick - Handler when card is clicked
 * @param {Function} onEdit - Handler for edit button (optional)
 * @param {Function} onDelete - Handler for delete button (optional)
 * @param {Function} onAssignManager - Handler for assign manager button (optional, landlord only)
 * @param {boolean} showActions - Show edit/delete buttons
 */
const PropertyCard = ({
    property,
    onClick,
    onEdit,
    onDelete,
    onAssignManager,
    showActions = false
}) => {
    // Get cover image
    const coverImage = property.imageUrls?.[0] || property.images?.[0]?.url || null;

    // Format address
    const addressComponents = property.address
        ? parseAddress(property.address)
        : {
            streetNumber: property.streetNumber || '',
            streetName: property.streetName || '',
            ward: property.ward || '',
            district: property.district || '',
            city: property.city || ''
        };
    const displayAddress = formatAddress(addressComponents) || property.city || 'Location not specified';

    return (
        <div
            className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-all duration-200 hover:-translate-y-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500 relative"
            role="button"
            tabIndex={0}
            onClick={() => onClick?.(property.id)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onClick?.(property.id);
                }
            }}
        >
            {/* Floating Action Buttons */}
            {showActions && (onEdit || onDelete) && (
                <div className="absolute top-3 left-3 z-10 flex gap-2">
                    {onEdit && (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onEdit(property);
                            }}
                            className="w-9 h-9 rounded-full bg-white/90 text-gray-700 shadow hover:text-purple-700 hover:bg-white transition-colors"
                            aria-label="Edit property"
                        >
                            <svg className="w-4 h-4 mx-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 20h9" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>
                    )}
                    {onDelete && (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onDelete(property);
                            }}
                            className="w-9 h-9 rounded-full bg-white/90 text-red-600 shadow hover:bg-white transition-colors"
                            aria-label="Delete property"
                        >
                            <svg className="w-4 h-4 mx-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M18 6L6 18" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>
                    )}
                    {onAssignManager && (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onAssignManager(property);
                            }}
                            className="w-9 h-9 rounded-full bg-white/90 text-blue-600 shadow hover:bg-white transition-colors"
                            aria-label="Assign property manager"
                            title="Assign Manager"
                        >
                            <svg className="w-4 h-4 mx-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
                                <circle cx="8.5" cy="7" r="4" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M20 8v6M23 11h-6" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>
                    )}
                </div>
            )}

            {/* Cover Image */}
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
                        <path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M3 14l4-4 3 3 4-4 7 7" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M14 7h.01" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="text-sm">No images yet</span>
                </div>

                {/* Status Badge */}
                <div className="absolute top-3 right-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(property.status)}`}>
                        {getStatusLabel(property.status)}
                    </span>
                </div>
            </div>

            {/* Property Details */}
            <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-900 line-clamp-1 mb-2">
                    {property.title}
                </h3>

                <p className="text-sm text-gray-600 mb-2 flex items-center">
                    <svg className="w-4 h-4 mr-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="line-clamp-1">{displayAddress}</span>
                </p>

                <p className="text-xl font-bold text-purple-600">
                    {formatPrice(property.price)}<span className="text-sm font-normal text-gray-600">/month</span>
                </p>
            </div>
        </div>
    );
};

export default PropertyCard;
