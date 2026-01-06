import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import AppLayout from '../../components/common/AppLayout';
import Button from '../../components/common/Button';
import propertyService from '../../services/propertyService';
import leaseService from '../../services/leaseService';
import profileService from '../../services/profileService';
import LeaseStatusBadge from '../../components/lease/LeaseStatusBadge';
import SummaryCard from '../../components/lease/SummaryCard';
import { formatPrice, getUserRoleLabel } from '../../utils/constants';

function PropertyLeases() {
  const { propertyId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();

  const [property, setProperty] = useState(null);
  const [loadingProperty, setLoadingProperty] = useState(true);
  const [leases, setLeases] = useState([]);
  const [loadingLeases, setLoadingLeases] = useState(true);
  const [leasesError, setLeasesError] = useState(null);
  const [accessDenied, setAccessDenied] = useState(false);

  // Get user role
  const primaryRole = getUserRoleLabel(user);
  const isManager = primaryRole === 'Property Manager';
  const isLandlord = primaryRole === 'Landlord';

  // Verify property access - user must be owner or manager of the property
  useEffect(() => {
    const verifyAccessAndFetchProperty = async () => {
      if (!user) return;
      
      try {
        setLoadingProperty(true);
        setAccessDenied(false);
        
        // Fetch the property details
        const data = await propertyService.getPropertyById(propertyId);
        
        if (!data) {
          setProperty(null);
          toast.error('Property not found.');
          navigate(-1);
          return;
        }

        // Get current user's profile to compare IDs
        const currentUserProfile = await profileService.searchUserByEmail(user.email);
        const currentUserId = currentUserProfile?.userId;

        // Check if user is owner or manager
        const isOwner = data.landlordID === currentUserId;
        const isPropertyManagerOfThis = isManager && data.managerId === currentUserId;

        if (!isOwner && !isPropertyManagerOfThis) {
          setAccessDenied(true);
          toast.error('Access denied. You do not own or manage this property.');
          navigate(-1);
          return;
        }

        setProperty(data);
      } catch (error) {
        console.error('Failed to fetch property for leases:', error);
        setProperty(null);
        toast.error('Failed to load property.');
      } finally {
        setLoadingProperty(false);
      }
    };
    
    verifyAccessAndFetchProperty();
  }, [propertyId, user, isManager, navigate, toast]);

  useEffect(() => {
    const fetchLeases = async () => {
      try {
        setLoadingLeases(true);
        setLeasesError(null);
        const response = await leaseService.getPropertyLeases(propertyId);
        setLeases(Array.isArray(response) ? response : []);
      } catch (error) { 
        console.error('Failed to fetch leases for property:', error);
        toast.error('Unable to load leases right now.');
        setLeases([]);
      } finally {
        setLoadingLeases(false);
      }
    };

    fetchLeases();
  }, [propertyId]);
  
  const totalActive = leases.filter((l) => l?.status === 'ACTIVE').length;
  const totalPending = leases.filter((l) => l?.status === 'INACTIVE').length;
  const totalPast = leases.filter((l) => l?.status === 'ENDED').length;

  return (
    <AppLayout>
      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* Back link */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Leases for this property
            </h1>
            {loadingProperty ? (
              <p className="text-sm text-gray-500 mt-1">Loading property details…</p>
            ) : property ? (
              <p className="text-sm text-gray-600 mt-1">
                {property.title} · {property.address}, {property.city}
              </p>
            ) : (
              <p className="text-sm text-gray-500 mt-1">
                Unable to load property details.
              </p>
            )}
          </div>

          <Button
            onClick={() =>
              navigate(`/landlord/properties/${propertyId}/leases/new`)
            }
          >
            Create new lease
          </Button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <SummaryCard label="Active leases" value={totalActive} />
          <SummaryCard label="Pending approvals" value={totalPending} />
          <SummaryCard label="Past leases" value={totalPast} />
        </div>

        {/* Lease table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                <th className="px-4 py-2 text-left">Tenant</th>
                <th className="px-4 py-2 text-left">Email</th>
                <th className="px-4 py-2 text-left">Period</th>
                <th className="px-4 py-2 text-right">Rent /mo</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {leases.map((lease) => (
                <tr key={lease.id || lease.leaseId}>
                  <td className="px-4 py-3 text-gray-900 font-medium">
                    { lease.tenantProfile?.fullName || 'Unknown tenant'}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    { lease.tenantProfile?.email || '—'}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {lease.startDate || 'N/A'} – {lease.endDate || 'N/A'}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-900">
                    {property?.price ? formatPrice(property.price) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <LeaseStatusBadge status={lease.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        navigate(
                          `/landlord/properties/${propertyId}/leases/${lease.id || lease.leaseId}`,
                          { state: { lease, property } }
                        )
                      }
                    >
                      View details
                    </Button>
                  </td>
                </tr>
              ))}
              {loadingLeases && (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-sm text-gray-500 text-center">
                    Loading leases…
                  </td>
                </tr>
              )}
              {leasesError && !loadingLeases && (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-sm text-rose-600 text-center">
                    {leasesError}
                  </td>
                </tr>
              )}
              {!loadingLeases && leases.length === 0 && !leasesError && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-6 text-sm text-gray-500 text-center"
                  >
                    No leases have been created for this property yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}

export default PropertyLeases;
