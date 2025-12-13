import Button from '../common/Button';
import LeaseStatusBadge from './LeaseStatusBadge';
import { formatPrice } from '../../utils/constants';

/**
 * LeaseCard - Displays a lease summary card with property image, details, and status.
 */
const LeaseCard = ({ lease, onNavigate }) => {
  const property = lease.property || {};
  const image = property.imageUrl || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format&fit=crop&q=80';

  return (
    <div className="border border-gray-100 rounded-lg p-4 hover:shadow-sm transition-shadow">
      <div className="flex gap-4">
        <div className="flex-shrink-0">
          <img
            src={image}
            alt={property.title || 'Property'}
            className="w-36 h-28 object-cover rounded-lg"
          />
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {property.title || lease.propertyTitle || 'Untitled property'}
              </h3>
              <p className="text-sm text-gray-600">
                {property.address || lease.propertyAddress || 'Address unavailable'}
              </p>
            </div>
            <LeaseStatusBadge status={lease.status} />
          </div>

          <p className="text-sm text-gray-700">
            {lease.startDate || 'N/A'} – {lease.endDate || 'N/A'}
          </p>

          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Rent: {property.price ? formatPrice(property.price) : '—'}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                onNavigate(`/tenant/leases/${lease.id || lease.leaseId}`, { state: { lease } })
              }
            >
              View details
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaseCard;
