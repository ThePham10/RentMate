import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/common/AppLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import propertyService from '../../services/propertyService';
import leaseService from '../../services/leaseService';
import profileService from '../../services/profileService';
import {
  StatCard,
  LeaseRow,
  BuildingIcon,
  CheckBadgeIcon,
  HomeIcon,
  DocumentIcon,
} from '../../components/dashboard';

// -----------------------------------------------------------------------------
// Chart Components (Simple SVG-based charts)
// -----------------------------------------------------------------------------

/**
 * Simple Donut Chart for property status distribution
 */
const PropertyStatusChart = ({ rented, available, total }) => {
  const rentedPercent = total > 0 ? (rented / total) * 100 : 0;
  const availablePercent = total > 0 ? (available / total) * 100 : 0;
  
  // SVG donut chart calculations
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const rentedOffset = circumference - (rentedPercent / 100) * circumference;
  const availableOffset = circumference - (availablePercent / 100) * circumference;

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-gray-400">
        <BuildingIcon className="w-12 h-12 mb-2" />
        <p className="text-sm">No properties yet</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-8">
      <div className="relative">
        <svg width="160" height="160" className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#374151"
            strokeWidth="20"
          />
          {/* Available segment */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="20"
            strokeDasharray={circumference}
            strokeDashoffset={availableOffset}
            className="transition-all duration-700 ease-out"
          />
          {/* Rented segment */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#10b981"
            strokeWidth="20"
            strokeDasharray={circumference}
            strokeDashoffset={rentedOffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
            style={{ transform: `rotate(${availablePercent * 3.6}deg)`, transformOrigin: '80px 80px' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-white">{total}</span>
          <span className="text-xs text-gray-400">Properties</span>
        </div>
      </div>
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
          <span className="text-sm text-gray-300">Rented ({rented})</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-amber-500"></div>
          <span className="text-sm text-gray-300">Available ({available})</span>
        </div>
      </div>
    </div>
  );
};

/**
 * Bar Chart for Monthly Income (placeholder with mock data)
 */
const MonthlyIncomeChart = ({ /* incomeData */ }) => {
  // TODO: Replace with actual income data from API
  // const incomeData = await incomeService.getMonthlyIncome();
  const mockIncomeData = [
    { month: 'Jul', amount: 4200 },
    { month: 'Aug', amount: 3800 },
    { month: 'Sep', amount: 4500 },
    { month: 'Oct', amount: 4100 },
    { month: 'Nov', amount: 4800 },
    { month: 'Dec', amount: 5200 },
  ];

  const maxAmount = Math.max(...mockIncomeData.map(d => d.amount));
  const totalIncome = mockIncomeData.reduce((sum, d) => sum + d.amount, 0);

  return (
    <div>
      <div className="flex items-baseline justify-between mb-4">
        <div>
          <p className="text-2xl font-bold text-white">${totalIncome.toLocaleString()}</p>
          <p className="text-xs text-gray-400">Last 6 months total</p>
        </div>
        <span className="text-emerald-400 text-sm font-medium">+12.5%</span>
      </div>
      <div className="flex items-end justify-between gap-2 h-32">
        {mockIncomeData.map((data, index) => (
          <div key={data.month} className="flex-1 flex flex-col items-center gap-1">
            <div 
              className="w-full bg-gradient-to-t from-purple-600 to-purple-400 rounded-t-md transition-all duration-500 hover:from-purple-500 hover:to-purple-300"
              style={{ 
                height: `${(data.amount / maxAmount) * 100}%`,
                minHeight: '8px'
              }}
            ></div>
            <span className="text-xs text-gray-500">{data.month}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Top Properties Card (placeholder with mock data)
 */
const TopPropertiesCard = ({ properties }) => {
  // TODO: Replace with actual property income data from API
  // const propertyIncome = await propertyService.getPropertyIncomeStats();
  const mockTopProperties = properties.slice(0, 3).map((prop, index) => ({
    id: prop.id,
    name: prop.name || prop.title || `Property ${index + 1}`,
    income: [2500, 1800, 1500][index] || 0, // Mock income
    occupancy: prop.status === 'RENTED' ? 100 : 0,
  }));

  if (mockTopProperties.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        <HomeIcon className="w-10 h-10 mx-auto mb-2" />
        <p className="text-sm">Add properties to see performance</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {mockTopProperties.map((prop, index) => (
        <div key={prop.id} className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold
            ${index === 0 ? 'bg-amber-500/20 text-amber-400' : 
              index === 1 ? 'bg-gray-500/20 text-gray-400' : 
              'bg-orange-500/20 text-orange-400'}`}>
            {index + 1}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{prop.name}</p>
            <p className="text-xs text-gray-400">${prop.income}/mo</p>
          </div>
          <div className="text-right">
            <span className={`text-xs px-2 py-1 rounded-full ${
              prop.occupancy === 100 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
            }`}>
              {prop.occupancy}% occupied
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

/**
 * Occupancy Rate Gauge
 */
const OccupancyGauge = ({ rented, total }) => {
  const occupancyRate = total > 0 ? Math.round((rented / total) * 100) : 0;
  const strokeDashoffset = 283 - (283 * occupancyRate) / 100;

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg width="120" height="120" className="transform -rotate-90">
          <circle
            cx="60"
            cy="60"
            r="45"
            fill="none"
            stroke="#374151"
            strokeWidth="12"
          />
          <circle
            cx="60"
            cy="60"
            r="45"
            fill="none"
            stroke={occupancyRate >= 75 ? '#10b981' : occupancyRate >= 50 ? '#f59e0b' : '#ef4444'}
            strokeWidth="12"
            strokeDasharray="283"
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-white">{occupancyRate}%</span>
        </div>
      </div>
      <p className="text-sm text-gray-400 mt-2">Occupancy Rate</p>
    </div>
  );
};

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [landlordProfile, setLandlordProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);

  // TODO: Add state for income data when API is available
  // const [incomeData, setIncomeData] = useState([]);
  // const [incomeLoading, setIncomeLoading] = useState(true);

  // Fetch landlord's properties
  const fetchProperties = useCallback(async () => {
    try {
      const data = await propertyService.getMyProperties();
      setProperties(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch properties:', err);
      setError('Unable to load properties.');
      toast.error('Unable to load properties.');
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

  // TODO: Fetch income data when API is available
  // const fetchIncomeData = useCallback(async () => {
  //   try {
  //     setIncomeLoading(true);
  //     const data = await incomeService.getMonthlyIncome();
  //     setIncomeData(data);
  //   } catch (err) {
  //     console.error('Failed to fetch income data:', err);
  //   } finally {
  //     setIncomeLoading(false);
  //   }
  // }, []);

  // Fetch landlord profile for greeting
  useEffect(() => {
    const fetchProfile = async () => {
      setProfileLoading(true);
      try {
        const profile = await profileService.getProfile();
        setLandlordProfile(profile);
      } catch (err) {
        console.warn('Could not fetch profile:', err);
      } finally {
        setProfileLoading(false);
      }
    };
    fetchProfile();
  }, []);

  // Initial data load
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      await fetchProperties();
      // TODO: Uncomment when income API is available
      // await fetchIncomeData();
      setLoading(false);
    };
    loadData();
  }, [fetchProperties]);

  // Fetch leases once properties are loaded
  useEffect(() => {
    if (properties.length > 0) {
      fetchLeases(properties);
    }
  }, [properties, fetchLeases]);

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

  const displayName = landlordProfile?.fullName || user?.email?.split('@')[0] || 'Landlord';
  const isLoading = loading || profileLoading;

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
              <div className="bg-gray-800 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Property Status</h3>
                <PropertyStatusChart 
                  rented={stats.rented} 
                  available={stats.available} 
                  total={stats.total} 
                />
              </div>

              {/* Monthly Income Chart */}
              <div className="bg-gray-800 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Monthly Income</h3>
                <MonthlyIncomeChart />
                <p className="text-xs text-gray-500 mt-3 italic">* Demo data - connect API for real income</p>
              </div>

              {/* Occupancy + Top Properties */}
              <div className="bg-gray-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">Performance</h3>
                </div>
                <div className="flex justify-center mb-6">
                  <OccupancyGauge rented={stats.rented} total={stats.total} />
                </div>
                <div className="border-t border-gray-700 pt-4">
                  <h4 className="text-sm font-medium text-gray-400 mb-3">Top Properties</h4>
                  <TopPropertiesCard properties={properties} />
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
