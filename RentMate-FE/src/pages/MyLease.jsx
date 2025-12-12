import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import AppLayout from '../components/common/AppLayout';
import LeaseStatusBadge from '../components/lease/LeaseStatusBadge';
import leaseService from '../services/leaseService';
import { formatPrice } from '../utils/constants';

const MyLease = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [leases, setLeases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLeases = async () => {
      if (!user) {
        setLoading(false);
        setLeases([]);
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const response = await leaseService.getTenantLeases(user);
        console.log(response);
        setLeases(Array.isArray(response) ? response : []);
      } catch (err) {
        console.error('Failed to fetch tenant leases', err);
        setError('Unable to load your leases right now.');
        setLeases([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLeases();
  }, [user]);

  const { currentLeases, unfinishedLeases, pastLeases } = useMemo(() => {
    const current = [];
    const unfinished = [];
    const past = [];

    leases.forEach((lease) => {
      const status = lease.status;
      if (status === 'ACTIVE') current.push(lease);
      else if (status === 'ENDED') past.push(lease);
      else unfinished.push(lease);
    });

    return { currentLeases: current, unfinishedLeases: unfinished, pastLeases: past };
  }, [leases]);

  const renderSection = (title, items) => {
    if (!items?.length) return null;
    return (
      <section className="bg-white rounded-xl shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          <span className="text-sm text-gray-500">{items.length} lease{items.length > 1 ? 's' : ''}</span>
        </div>
        <div className="space-y-4">
          {items.map((lease) => (
            <LeaseCard key={lease.id || lease.leaseId} lease={lease} onNavigate={navigate} />
          ))}
        </div>
      </section>
    );
  };

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-7xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My leases</h1>
          <p className="text-sm text-gray-600 mt-1">All leases associated with your account.</p>
        </div>

        {loading && <div className="text-sm text-gray-500">Loading leases…</div>}
        {error && !loading && <div className="text-sm text-rose-600">{error}</div>}

        {!loading && !error && (
          <div className="space-y-5">
            {renderSection('Current leases', currentLeases)}
            {renderSection('Unfinished leases', unfinishedLeases)}
            {renderSection('Past leases', pastLeases)}

            {!currentLeases.length && !unfinishedLeases.length && !pastLeases.length && (
              <div className="text-sm text-gray-500">No leases found for your account.</div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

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

export default MyLease;
