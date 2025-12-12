import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/common/AppLayout';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import propertyService from '../../services/propertyService';
import leaseService from '../../services/leaseService';
import profileService from '../../services/profileService';
import { getStatusLabel, formatPrice, formatAddress } from '../../utils/constants';

// -----------------------------------------------------------------------------
// Icon Components
// -----------------------------------------------------------------------------

/** Building/property icon for total properties stat */
function BuildingIcon({ className = 'w-6 h-6' }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  );
}

/** Checkmark icon for rented/active properties */
function CheckBadgeIcon({ className = 'w-6 h-6' }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

/** Home icon for available/vacant properties */
function HomeIcon({ className = 'w-6 h-6' }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
    </svg>
  );
}

/** Document/lease icon for active leases */
function DocumentIcon({ className = 'w-6 h-6' }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
  );
}

/** Arrow right icon for navigation links */
function ArrowRightIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
  );
}

/** Plus icon for add actions */
function PlusIcon({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}

/** Eye icon for view actions */
function EyeIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

// -----------------------------------------------------------------------------
// Stat Card Component
// -----------------------------------------------------------------------------

/**
 * Dashboard statistic card with icon, value, label, and optional trend.
 */
function StatCard({ icon: Icon, iconBg, iconColor, value, label, trend, onClick }) {
  return (
    <div
      className={`bg-white rounded-2xl shadow-sm p-6 transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5' : ''
      }`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick() : undefined}
    >
      <div className="flex items-start justify-between">
        <div className={`p-3 rounded-xl ${iconBg}`}>
          <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>
        {trend && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
            {trend}
          </span>
        )}
      </div>
      <div className="mt-4">
        <p className="text-3xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500 mt-1">{label}</p>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Property Card Component
// -----------------------------------------------------------------------------

/**
 * Compact property card for the dashboard property list.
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

// -----------------------------------------------------------------------------
// Recent Lease Row Component
// -----------------------------------------------------------------------------

/**
 * Row displaying a recent lease with tenant info and status.
 */
function LeaseRow({ lease, onView }) {
  const tenant = lease.tenantProfile;
  const statusStyles = {
    ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    ENDED: 'bg-gray-100 text-gray-600 border-gray-200',
  };
  const statusClass = statusStyles[lease.status] || statusStyles.PENDING;

  return (
    <div
      className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 px-2 -mx-2 rounded-lg cursor-pointer transition-colors"
      onClick={onView}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onView()}
    >
      <div className="flex items-center gap-3 min-w-0">
        {/* Tenant avatar */}
        <div className="w-9 h-9 rounded-full bg-purple-100 flex items-center justify-center text-sm font-semibold text-purple-700 flex-shrink-0 overflow-hidden">
          {tenant?.avatarUrl ? (
            <img src={tenant.avatarUrl} alt={tenant.fullName || 'Tenant'} className="w-full h-full object-cover" />
          ) : (
            (tenant?.fullName?.charAt(0) || tenant?.email?.charAt(0) || 'T').toUpperCase()
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">
            {tenant?.fullName || tenant?.email || 'Tenant'}
          </p>
          <p className="text-xs text-gray-500 truncate">
            {lease.startDate} – {lease.endDate}
          </p>
        </div>
      </div>
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusClass}`}>
        {lease.status || 'Pending'}
      </span>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Quick Action Button Component
// -----------------------------------------------------------------------------

function QuickAction({ icon: Icon, label, description, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 hover:border-purple-200 hover:shadow-sm transition-all duration-200 text-left w-full group"
    >
      <div className="p-2.5 rounded-lg bg-purple-50 text-purple-600 group-hover:bg-purple-100 transition-colors">
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900">{label}</p>
        <p className="text-xs text-gray-500">{description}</p>
      </div>
      <ArrowRightIcon className="w-4 h-4 text-gray-400 group-hover:text-purple-600 transition-colors" />
    </button>
  );
}

// -----------------------------------------------------------------------------
// Main Dashboard Component
// -----------------------------------------------------------------------------

/**
 * Landlord Dashboard - displays property overview, recent leases,
 * and quick actions for property management.
 */
const LandlordDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // State for fetched data
  const [properties, setProperties] = useState([]);
  const [recentLeases, setRecentLeases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [landlordProfile, setLandlordProfile] = useState(null);

  // Fetch landlord's properties
  const fetchProperties = useCallback(async () => {
    try {
      const data = await propertyService.getMyProperties();
      setProperties(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch properties:', err);
      setError('Unable to load properties.');
    }
  }, []);

  // Fetch all leases for landlord's properties
  const fetchLeases = useCallback(async (propertyList) => {
    if (!propertyList.length) {
      setRecentLeases([]);
      return;
    }

    try {
      const allLeases = [];
      // Fetch leases for each property (limit to first 5 properties for performance)
      const propertiesToFetch = propertyList.slice(0, 5);
      for (const prop of propertiesToFetch) {
        try {
          const leases = await leaseService.getPropertyLeases(prop.id);
          if (Array.isArray(leases)) {
            // Add property reference to each lease
            allLeases.push(...leases.map((l) => ({ ...l, property: prop })));
          }
        } catch (err) {
          console.warn(`Could not fetch leases for property ${prop.id}`, err);
        }
      }
      // Sort by start date descending and take most recent
      allLeases.sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
      setRecentLeases(allLeases.slice(0, 5));
    } catch (err) {
      console.error('Failed to fetch leases:', err);
    }
  }, []);

  // Fetch landlord profile for greeting
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const profile = await profileService.getProfile();
        setLandlordProfile(profile);
      } catch (err) {
        console.warn('Could not fetch profile:', err);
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

  // Navigation handlers
  const handleViewProperty = (id) => navigate(`/properties/${id}`);
  const handleManageLeases = (id) => navigate(`/landlord/properties/${id}/leases`);
  const handleViewLease = (lease) => {
    const propertyId = lease.property?.id || lease.propertyID || lease.propertyId;
    const leaseId = lease.id || lease.leaseId;
    navigate(`/landlord/properties/${propertyId}/leases/${leaseId}`, { state: { lease, property: lease.property } });
  };

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header with greeting */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            {greeting}, {displayName}! 👋
          </h1>
          <p className="text-gray-600 mt-1">Here's an overview of your rental portfolio</p>
        </div>

        {/* Error state */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Loading state */}
        {loading ? (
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

            {/* Main content grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left: Properties list */}
              <div className="lg:col-span-2 space-y-6">
                {/* My Properties Section */}
                <section className="bg-white rounded-2xl shadow-sm p-6">
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-semibold text-gray-900">My Properties</h2>
                    <button
                      onClick={() => navigate('/property-management')}
                      className="text-sm text-purple-600 hover:text-purple-800 font-medium flex items-center gap-1"
                    >
                      View all <ArrowRightIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {properties.length === 0 ? (
                    <div className="text-center py-10">
                      <div className="w-16 h-16 mx-auto rounded-full bg-purple-50 flex items-center justify-center mb-4">
                        <BuildingIcon className="w-8 h-8 text-purple-400" />
                      </div>
                      <p className="text-gray-600 mb-4">You haven't added any properties yet</p>
                      <Button onClick={() => navigate('/property-management')} size="sm">
                        <PlusIcon className="w-4 h-4 mr-1.5" /> Add Property
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {properties.slice(0, 4).map((property) => (
                        <PropertyCard
                          key={property.id}
                          property={property}
                          onView={handleViewProperty}
                          onManageLeases={handleManageLeases}
                        />
                      ))}
                    </div>
                  )}
                </section>

                {/* Recent Leases Section */}
                <section className="bg-white rounded-2xl shadow-sm p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">Recent Leases</h2>
                    <span className="text-xs text-gray-500">{recentLeases.length} lease{recentLeases.length !== 1 ? 's' : ''}</span>
                  </div>

                  {recentLeases.length === 0 ? (
                    <div className="text-center py-8">
                      <DocumentIcon className="w-10 h-10 mx-auto text-gray-300 mb-3" />
                      <p className="text-sm text-gray-500">No leases yet</p>
                    </div>
                  ) : (
                    <div>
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
              </div>

              {/* Right: Quick Actions */}
              <div className="space-y-6">
                <section>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
                  <div className="space-y-3">
                    <QuickAction
                      icon={PlusIcon}
                      label="Add New Property"
                      description="List a new rental property"
                      onClick={() => navigate('/property-management')}
                    />
                    <QuickAction
                      icon={BuildingIcon}
                      label="Manage Properties"
                      description="Edit, update, or remove listings"
                      onClick={() => navigate('/property-management')}
                    />
                    <QuickAction
                      icon={DocumentIcon}
                      label="View All Leases"
                      description="Manage tenant agreements"
                      onClick={() => navigate('/property-management')}
                    />
                    <QuickAction
                      icon={() => (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                        </svg>
                      )}
                      label="Messages"
                      description="Chat with your tenants"
                      onClick={() => navigate('/message')}
                    />
                  </div>
                </section>

                {/* Tips Card */}
                <section className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-2xl p-6 text-white">
                  <h3 className="font-semibold mb-2">💡 Pro Tip</h3>
                  <p className="text-sm text-purple-100 leading-relaxed">
                    Keep your property listings updated with high-quality photos and accurate descriptions to attract more tenants.
                  </p>
                </section>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default LandlordDashboard;
