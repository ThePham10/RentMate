import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/common/AppLayout';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import propertyService from '../../services/propertyService';
import leaseService from '../../services/leaseService';
import profileService from '../../services/profileService';
import {
  StatCard,
  PropertyCard,
  LeaseRow,
  QuickAction,
  BuildingIcon,
  CheckBadgeIcon,
  HomeIcon,
  DocumentIcon,
  ArrowRightIcon,
  DashboardPlusIcon,
  ChatBubbleIcon,
} from '../../components/dashboard';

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
  const toast = useToast();

  // State for fetched data
  const [properties, setProperties] = useState([]);
  const [recentLeases, setRecentLeases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [landlordProfile, setLandlordProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);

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
  }, [toast]);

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
  
  // Combined loading state - wait for both properties and profile
  const isLoading = loading || profileLoading;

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
                        <DashboardPlusIcon className="w-4 h-4 mr-1.5" /> Add Property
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
                      icon={DashboardPlusIcon}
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
