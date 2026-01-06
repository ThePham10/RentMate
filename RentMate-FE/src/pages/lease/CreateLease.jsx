import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import AppLayout from '../../components/common/AppLayout';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import profileService from '../../services/profileService'
import propertyService from '../../services/propertyService';
import { SearchIcon } from '../../components/common/GeneralIcon';
import leaseService from '../../services/leaseService';
import SummaryRow from '../../components/lease/SummaryRow';
import { formatPrice, getUserRoleLabel } from '../../utils/constants';
// Backend handles notification creation - commented out frontend fallback
// import { notifyLeaseCreated } from '../../components/notification';

function CreateLease() {
  const { propertyId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
    
  const [property, setProperty] = useState(null);
  const [loadingProperty, setLoadingProperty] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  const [title, setTitle] = useState('');
  const [tenantEmail, setTenantEmail] = useState('');
  const [tenantSearchLoading, setTenantSearchLoading] = useState(false);
  const [tenantResult, setTenantResult] = useState(null);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [rentPerMonth, setRentPerMonth] = useState('');
  const [deposit] = useState('');
  const [sumError, setSumError] = useState('');

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get user role
  const primaryRole = getUserRoleLabel(user);
  const isManager = primaryRole === 'Property Manager';

  // Lock rent input when the property already defines a price
  const isRentLocked = property?.price != null;

  // Load property details and verify access
  useEffect(() => {
    const verifyAccessAndFetchProperty = async () => {
      if (!user) return;
      
      try {
        setLoadingProperty(true);
        setAccessDenied(false);
        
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
        if (data?.price) {
          setRentPerMonth(String(data.price));
        }
        if (data?.title) {
          setTitle(`Lease for ${data.title}`);
        }
      } catch (error) {
        console.error('Failed to fetch property:', error);
        setProperty(null);
        toast.error('Failed to load property.');
      } finally {
        setLoadingProperty(false);
      }
    };
    
    verifyAccessAndFetchProperty();
  }, [propertyId, user, isManager, navigate, toast]);

  // Derived: number of months between start & end
  const months = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) {
      return 0;
    }
    const years = end.getFullYear() - start.getFullYear();
    const monthsDiff = end.getMonth() - start.getMonth() + years * 12;
    return Math.max(monthsDiff || 0, 1);
  }, [startDate, endDate]);

  const totalRent = useMemo(() => {
    const rent = Number(rentPerMonth) || 0;
    return rent * months;
  }, [rentPerMonth, months]);

  const firstPaymentAmount = useMemo(() => {
    const rent = Number(rentPerMonth) || 0;
    const dep = Number(deposit) || 0;
    return rent + dep;
  }, [rentPerMonth, deposit]);

  const handleSearchTenant = async (e) => {
    e.preventDefault();
    if (!tenantEmail.trim()) {
      setTenantResult(null);
      return;
    }
    try {
      setTenantSearchLoading(true);
      const user = await profileService.searchUserByEmail(tenantEmail.trim());
      if (user) {
        setTenantResult(user);
      } else {
        setTenantResult(null);
        toast.error('No tenant found with this email address.');
      }
    } catch (error) {
      console.error('Tenant search failed:', error);
      setTenantResult(null);
      toast.error('No tenant found with this email address.');
    } finally {
      setTenantSearchLoading(false);
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!title.trim()) nextErrors.title = 'Please enter a lease title';
    if (!tenantResult) nextErrors.tenantEmail = 'Please search and select a tenant';
    if (!startDate) nextErrors.startDate = 'Please select a start date';
    if (!endDate) nextErrors.endDate = 'Please select an end date';
    if (!rentPerMonth || Number(rentPerMonth) <= 0) {
      nextErrors.rentPerMonth = 'Enter a valid monthly rent';
    }
    if (months <= 0) {
      nextErrors.dateRange = 'End date must be after start date';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSumError('');
    if (!validate()) return;

    try {
      setIsSubmitting(true);
      await leaseService.createLease({
        property,
        tenantResult,
        title,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        // months,
        // rentPerMonth: Number(rentPerMonth),
        // deposit: Number(deposit) || 0,
        // totalRent,
      });

      // Backend handles notification creation - commented out frontend fallback
      // if (tenantResult?.userId) {
      //   notifyLeaseCreated(tenantResult.id, {
      //     propertyId: property?.id,
      //     propertyTitle: property?.title,
      //     startDate: new Date(startDate).toISOString(),
      //     endDate: new Date(endDate).toISOString(),
      //   });
      // }

      toast.success('Lease created successfully!');
      // For now, navigate to property leases page
      navigate(`/landlord/properties/${propertyId}/leases`);
    } catch (error) {
      console.error('Failed to create lease:', error);
      toast.error('Failed to create lease. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl px-4 py-8">
        {/* Back button */}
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
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Create new lease</h1>
          {loadingProperty ? (
            <p className="mt-1 text-sm text-gray-500">
              Loading property details…
            </p>
          ) : property ? (
            <p className="mt-1 text-sm text-gray-600">
              For property:{' '}
              <span className="font-medium text-gray-900">
                {property.title}
              </span>{' '}
              · {property.address}, {property.city}
            </p>
          ) : (
            <p className="mt-1 text-sm text-red-500">
              Could not load property details.
            </p>
          )}
        </div>

        {/* Error banner */}
        {sumError && (
          <div className="mb-4 bg-red-50 border border-red-100 text-red-700 text-sm rounded-lg px-4 py-2">
            {sumError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: main fields */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-lg shadow-sm p-5 space-y-4">
              <Input
                label="Lease title"
                name="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 12-month lease for Unit 3B"
                error={errors.title}
              />

              {/* Tenant email + search */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tenant email
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="email"
                      value={tenantEmail}
                      onChange={(e) => setTenantEmail(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSearchTenant(e);
                        }
                      }}
                      placeholder="tenant@example.com"
                      className={`w-full input-field pr-10 ${
                        errors.tenantEmail ? 'input-error' : ''
                      }`}
                    />
                    <button
                      type="button"
                      onClick={handleSearchTenant}
                      disabled={tenantSearchLoading}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-500 hover:text-primary-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                      aria-label="Search tenant"
                    >
                      {tenantSearchLoading ? (
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                      ) : (
                        <SearchIcon className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
                {errors.tenantEmail && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.tenantEmail}
                  </p>
                )}
                {tenantResult && (
                  <div className="mt-3 flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                    <div className="h-8 w-8 rounded-full bg-purple-500 text-white flex items-center justify-center text-xs font-semibold">
                      {tenantResult.fullName
                        ? tenantResult.fullName.charAt(0).toUpperCase()
                        : tenantResult.email?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {tenantResult.fullName || 'Found tenant'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {tenantResult.email}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className={`input-field w-full ${
                      errors.startDate ? 'input-error' : ''
                    }`}
                  />
                  {errors.startDate && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.startDate}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className={`input-field w-full ${
                      errors.endDate || errors.dateRange ? 'input-error' : ''
                    }`}
                  />
                  {(errors.endDate || errors.dateRange) && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.endDate || errors.dateRange}
                    </p>
                  )}
                </div>
              </div>

              {/* Rent & duration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rent per month
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={rentPerMonth}
                    onChange={(e) => setRentPerMonth(e.target.value)}
                    readOnly={isRentLocked}
                    aria-readonly={isRentLocked}
                    className={`input-field w-full ${
                      errors.rentPerMonth ? 'input-error' : ''
                    } ${isRentLocked ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                  />
                  {errors.rentPerMonth && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.rentPerMonth}
                    </p>
                  )}
                </div>
                {/* <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Deposit (optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={deposit}
                    onChange={(e) => setDeposit(e.target.value)}
                    className="input-field w-full"
                  />
                </div> */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duration (months)
                  </label>
                  <input
                    type="text"
                    value={months || ''}
                    readOnly
                    className="input-field w-full bg-gray-50"
                    placeholder="Auto-calculated"
                  />
                </div>
              </div>
            </div>

            {/* Document upload */}
            {/* <div className="bg-white rounded-lg shadow-sm p-5">
              <h2 className="text-sm font-semibold text-gray-900 mb-2">
                Lease documents
              </h2>
              <p className="text-xs text-gray-500 mb-3">
                Upload the signed lease agreement and any supporting documents. Tenants will
                be able to download these from their &quot;My Leases&quot; page.
              </p>
              <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 flex flex-col items-center justify-center gap-2">
                <p className="text-sm text-gray-600">
                  Drag &amp; drop files here, or click to upload
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => console.log('Open file picker')}
                >
                  Upload files
                </Button>
                <p className="text-xs text-gray-400">
                  PDF or image files up to 10MB.
                </p>
              </div>
            </div> */}
          </div>

          {/* Right: Summary + actions */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-lg shadow-sm p-5">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">
                Lease summary
              </h2>
              <div className="space-y-2 text-sm">
                <SummaryRow label="Rent per month" value={formatPrice(rentPerMonth)} />
                <SummaryRow label="Duration" value={months ? `${months} months` : '—'} />
                <SummaryRow label="Total rent" value={totalRent ? formatPrice(totalRent) : '—'} />
                {/* <SummaryRow label="Deposit" value={deposit ? formatLeaseCurrency(deposit) : '$0'} /> */}
                <div className="border-t border-gray-100 pt-2 mt-2">
                  <SummaryRow
                    label="First payment amount"
                    value={firstPaymentAmount ? formatPrice(firstPaymentAmount) : '—'}
                    highlight
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-5">
              <div className="flex flex-col gap-2">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  loading={isSubmitting}
                >
                  Create lease
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => navigate(`/landlord/properties/${propertyId}/leases`)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}

export default CreateLease;
