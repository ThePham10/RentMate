import { getStatusLabel, formatPrice, formatAddress } from '../../utils/constants';
import { EyeIcon, DocumentIcon } from './DashboardIcons';

/**
 * PropertyCard - Compact property card for the dashboard property list.
 */
function PropertyCard({ property, onView, onManageLeases }) {
  const image = property.imageUrls?.[0] || property.images?.[0]?.url || null;
  const address = formatAddress(property);
  const statusLabel = getStatusLabel(property.status);
  const isRented = property.status === 'RENTED';

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200">
      <div className="flex">
        {/* Property image or placeholder */}
        <div className="w-28 h-28 flex-shrink-0 bg-gray-100 flex items-center justify-center overflow-hidden">
          {image ? (
            <img src={image} alt={property.title} className="w-full h-full object-cover" />
          ) : (
            <span className="text-3xl">🏠</span>
          )}
        </div>
        {/* Property details */}
        <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-gray-900 truncate text-sm">{property.title}</h3>
              <span
                className={`flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                  isRented
                    ? 'bg-purple-50 text-purple-700'
                    : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                {statusLabel}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1 truncate">{address || 'No address'}</p>
            <p className="text-sm font-semibold text-purple-600 mt-1">
              {formatPrice(property.price)}<span className="text-xs text-gray-400 font-normal">/month</span>
            </p>
          </div>
          <div className="flex gap-2 mt-2">
            <button
              onClick={() => onView(property.id)}
              className="text-xs text-purple-600 hover:text-purple-800 font-medium flex items-center gap-1"
            >
              <EyeIcon className="w-3.5 h-3.5" /> View
            </button>
            <button
              onClick={() => onManageLeases(property.id)}
              className="text-xs text-gray-600 hover:text-gray-800 font-medium flex items-center gap-1"
            >
              <DocumentIcon className="w-3.5 h-3.5" /> Leases
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PropertyCard;
