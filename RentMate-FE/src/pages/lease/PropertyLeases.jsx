import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AppLayout from '../../components/common/AppLayout';
import Button from '../../components/common/Button';
import propertyService from '../../services/propertyService';
import { getStatusColor, getStatusLabel } from '../../utils/constants';

// Mock lease data – you will replace with API calls filtered by propertyId
const mockLeases = [
  {
    id: 1,
    tenantName: 'John Smith',
    tenantEmail: 'john.tenant@example.com',
    status: 'ACTIVE',
    startDate: 'Jan 01, 2025',
    endDate: 'Dec 31, 2025',
    rentPerMonth: 1800,
    nextPaymentDate: 'Mar 01, 2025',
  },
  {
    id: 2,
    tenantName: 'Mike Chen',
    tenantEmail: 'mike.tenant@example.com',
    status: 'PENDING',
    startDate: 'Apr 01, 2025',
    endDate: 'Mar 31, 2026',
    rentPerMonth: 1500,
    nextPaymentDate: 'On approval',
  },
  {
    id: 3,
    tenantName: 'Emily Davis',
    tenantEmail: 'emily.tenant@example.com',
    status: 'ENDED',
    startDate: 'Jan 01, 2024',
    endDate: 'Dec 31, 2024',
    rentPerMonth: 2000,
    nextPaymentDate: '—',
  },
];

const leaseStatusConfig = {
  ACTIVE: {
    label: 'Active',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  },
  PENDING: {
    label: 'Pending tenant',
    classes: 'bg-amber-50 text-amber-700 border-amber-100',
  },
  ENDED: {
    label: 'Ended',
    classes: 'bg-slate-50 text-slate-600 border-slate-200',
  },
};

function PropertyLeases() {
  const { propertyId } = useParams();
  const navigate = useNavigate();

  const [property, setProperty] = useState(null);
  const [loadingProperty, setLoadingProperty] = useState(true);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoadingProperty(true);
        const data = await propertyService.getPropertyById(propertyId);
        setProperty(data);
      } catch (error) {
        console.error('Failed to fetch property for leases:', error);
        setProperty(null);
      } finally {
        setLoadingProperty(false);
      }
    };
    fetchProperty();
  }, [propertyId]);

  const totalActive = mockLeases.filter((l) => l.status === 'ACTIVE').length;
  const totalPending = mockLeases.filter((l) => l.status === 'PENDING').length;
  const totalPast = mockLeases.filter((l) => l.status === 'ENDED').length;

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
                <th className="px-4 py-2 text-left">Next payment</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {mockLeases.map((lease) => (
                <tr key={lease.id}>
                  <td className="px-4 py-3 text-gray-900 font-medium">
                    {lease.tenantName}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {lease.tenantEmail}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {lease.startDate} – {lease.endDate}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-900">
                    ${lease.rentPerMonth.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {lease.nextPaymentDate}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={lease.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        navigate(
                          `/landlord/properties/${propertyId}/leases/${lease.id}`
                        )
                      }
                    >
                      View details
                    </Button>
                  </td>
                </tr>
              ))}
              {mockLeases.length === 0 && (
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

function SummaryCard({ label, value }) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const cfg = leaseStatusConfig[status] || leaseStatusConfig.ACTIVE;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${cfg.classes}`}
    >
      <span className="h-2 w-2 rounded-full bg-current" />
      {cfg.label}
    </span>
  );
}

export default PropertyLeases;
