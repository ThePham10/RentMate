import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/common/AppLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import propertyService from '../../services/propertyService';
import leaseService from '../../services/leaseService';
import paymentService from '../../services/paymentService';
import {
  StatCard,
  LeaseRow,
  BuildingIcon,
  CheckBadgeIcon,
  HomeIcon,
  DocumentIcon,
  PropertyStatusChart,
  MonthlyIncomeChart,
  TopPropertiesCard,
  OccupancyGauge,
} from '../../components/dashboard';

// -----------------------------------------------------------------------------
// Main Dashboard Component
// -----------------------------------------------------------------------------

/**
 * Landlord Dashboard - displays property statistics, charts,
 * and recent leases for property management overview.
 */
const LandlordDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  // State for fetched data
  const [properties, setProperties] = useState([]);
  const [recentLeases, setRecentLeases] = useState([]);
  const [incomeData, setIncomeData] = useState([]);
  const [incomeLoading, setIncomeLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch landlord's properties
  const fetchProperties = useCallback(async () => {
    try {
      const data = await propertyService.getMyLandlordProperties();
      const propertyList = Array.isArray(data) ? data : [];
      setProperties(propertyList);
      return propertyList;
    } catch (err) {
      console.error('Failed to fetch properties:', err);
      setError('Unable to load properties.');
      toast.error('Unable to load properties.');
      return [];
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch all leases for landlord's properties
  const fetchLeases = useCallback(async (propertyList) => {
    if (!propertyList.length) {
      setRecentLeases([]);
      return;
    }

    try {
      const allLeases = [];
      const propertiesToFetch = propertyList.slice(0, 5);
      for (const prop of propertiesToFetch) {
        try {
          const leases = await leaseService.getPropertyLeases(prop.id);
          if (Array.isArray(leases)) {
            allLeases.push(...leases.map((l) => ({ ...l, property: prop })));
          }
        } catch (err) {
          console.warn(`Could not fetch leases for property ${prop.id}`, err);
        }
      }
      allLeases.sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
      setRecentLeases(allLeases.slice(0, 5));
    } catch (err) {
      console.error('Failed to fetch leases:', err);
    }
  }, []);

  // Fetch income data from payments
  const fetchIncomeData = useCallback(async () => {
    try {
      setIncomeLoading(true);
      const payments = await paymentService.getPaymentsByLandlord();
      // Filter to only include successful/completed payments from the last 6 months
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      
      const recentPayments = (payments || []).filter((p) => {
        const paymentDate = new Date(p.paidAt || p.createdAt || p.paymentDate);
        return paymentDate >= sixMonthsAgo;
      });
      
      setIncomeData(recentPayments);
    } catch (err) {
      console.error('Failed to fetch income data:', err);
      // Don't show error toast for income - it's not critical
    } finally {
      setIncomeLoading(false);
    }
  }, []);

  // Initial data load - fetch both properties and leases
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);

      // Fetch properties first
      const propertyList = await fetchProperties();

      // Then fetch leases for those properties
      await fetchLeases(propertyList);

      // Fetch income data
      await fetchIncomeData();

      setLoading(false);
    };
    loadData();
  }, [fetchProperties, fetchLeases, fetchIncomeData]);

  // Computed statistics
  const stats = useMemo(() => {
    const total = properties.length;
    const rented = properties.filter((p) => p.status === 'RENTED').length;
    const available = properties.filter((p) => p.status === 'NOT_RENTED').length;
    const activeLeases = recentLeases.filter((l) => l.status === 'ACTIVE').length;
    return { total, rented, available, activeLeases };
  }, [properties, recentLeases]);

  // Greeting based on time of day
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  // Use user.fullName from AuthContext first (available immediately), 
  // then landlordProfile as backup, then email prefix as last resort
  const displayName = user?.fullName || user?.email?.split('@')[0] || 'Landlord';
  const isLoading = loading;

  // Navigation handler for lease details
  const handleViewLease = (lease) => {
    const propertyId = lease.property?.id || lease.propertyID || lease.propertyId;
    const leaseId = lease.id || lease.leaseId;
    navigate(`/landlord/properties/${propertyId}/leases/${leaseId}`, {
      state: { lease, property: lease.property }
    });
  };


  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header with greeting */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            {greeting}, {displayName}! 👋
          </h1>
          <p className="text-gray-600 mt-1">Here's your rental portfolio overview</p>
        </div>

        {/* Error state */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Loading state */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
            <span className="ml-3 text-gray-600">Loading dashboard...</span>
          </div>
        ) : (
          <>
            {/* Statistics Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard
                icon={BuildingIcon}
                iconBg="bg-purple-50"
                iconColor="text-purple-600"
                value={stats.total}
                label="Total Properties"
                onClick={() => navigate('/property-management')}
              />
              <StatCard
                icon={CheckBadgeIcon}
                iconBg="bg-emerald-50"
                iconColor="text-emerald-600"
                value={stats.rented}
                label="Rented"
                trend={stats.total > 0 ? `${Math.round((stats.rented / stats.total) * 100)}%` : null}
              />
              <StatCard
                icon={HomeIcon}
                iconBg="bg-amber-50"
                iconColor="text-amber-600"
                value={stats.available}
                label="Available"
              />
              <StatCard
                icon={DocumentIcon}
                iconBg="bg-blue-50"
                iconColor="text-blue-600"
                value={stats.activeLeases}
                label="Active Leases"
              />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {/* Property Status Distribution */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Property Status</h3>
                <PropertyStatusChart
                  rented={stats.rented}
                  available={stats.available}
                  total={stats.total}
                  variant="light"
                />
              </div>

              {/* Monthly Income Chart */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Income</h3>
                <MonthlyIncomeChart incomeData={incomeData} loading={incomeLoading} variant="light" />
              </div>

              {/* Occupancy + Top Properties */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Performance</h3>
                </div>
                <div className="flex justify-center mb-6">
                  <OccupancyGauge rented={stats.rented} total={stats.total} variant="light" />
                </div>
                <div className="border-t border-gray-200 pt-4">
                  <h4 className="text-sm font-medium text-gray-500 mb-3">Top Properties</h4>
                  <TopPropertiesCard properties={properties} variant="light" />
                </div>
              </div>
            </div>

            {/* Recent Leases Section */}
            <section className="bg-white rounded-2xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Recent Leases</h2>
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  {recentLeases.length} lease{recentLeases.length !== 1 ? 's' : ''}
                </span>
              </div>

              {recentLeases.length === 0 ? (
                <div className="text-center py-8">
                  <DocumentIcon className="w-10 h-10 mx-auto text-gray-300 mb-3" />
                  <p className="text-sm text-gray-500">No leases yet</p>
                  <p className="text-xs text-gray-400 mt-1">Leases will appear here once tenants sign agreements</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {recentLeases.map((lease) => (
                    <LeaseRow
                      key={lease.id || lease.leaseId}
                      lease={lease}
                      onView={() => handleViewLease(lease)}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default LandlordDashboard;
