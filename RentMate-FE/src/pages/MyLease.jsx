import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/common/AppLayout';
import LeaseCard from '../components/lease/LeaseCard';
import leaseService from '../services/leaseService';

const MyLease = () => {
  const { user } = useAuth();
  const toast = useToast();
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
        toast.error('Unable to load your leases right now.');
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

export default MyLease;
