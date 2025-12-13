// MaintenancePage.jsx
import React, { useMemo, useState } from 'react';
import AppLayout from '../components/common/AppLayout';
import Button from '../components/common/Button';

import TenantRequestList from '../components/maintenance/TenantRequestList';
import LandlordRequestTable from '../components/maintenance/LandlordRequestTable';
import MaintenanceStatsRow from '../components/maintenance/MaintenanceStatsRow';
import MaintenanceFilterDropdown from '../components/maintenance/MaintenanceFilterDropdown';
import NewMaintenanceRequestModal from '../components/maintenance/NewMaintenanceRequestModal';
import { PlusIcon} from '../components/common/GeneralIcon';
import { getUserRoleLabel } from '../utils/constants';
import { getUser } from '../utils/storage';

// -----------------------------------------------------------------------------
// Mock data for now
// -----------------------------------------------------------------------------

const MOCK_REQUESTS = [
  {
    id: 1,
    title: 'Leaking Kitchen Faucet',
    description: 'The kitchen faucet has been dripping constantly',
    unit: 'Apt 204',
    property: 'Apt 204',
    priority: 'high',
    status: 'in_progress',
    tenantName: 'John Smith',
    submittedAt: 'Nov 3, 2025',
    submittedRelative: '2 hours ago',
    lastUpdate: '2 hours ago',
    resolvedAt: null,
  },
  {
    id: 2,
    title: 'AC Not Cooling Properly',
    description: 'Air conditioning unit not cooling the apartment adequately',
    unit: 'Apt 204',
    property: 'Apt 204',
    priority: 'medium',
    status: 'pending',
    tenantName: 'Mike Chen',
    submittedAt: 'Oct 30, 2025',
    submittedRelative: '5 days ago',
    lastUpdate: '5 days ago',
    resolvedAt: null,
  },
  {
    id: 3,
    title: 'Garbage Disposal Jam',
    description: 'Disposal stopped; makes humming noise when switched on',
    unit: 'Apt 204',
    property: 'Condo 12B',
    priority: 'low',
    status: 'resolved',
    tenantName: 'Emily Davis',
    submittedAt: 'Sep 14, 2025',
    submittedRelative: '1 week ago',
    lastUpdate: 'Sep 16, 2025',
    resolvedAt: 'Sep 16, 2025',
  },
];

// -----------------------------------------------------------------------------
// Main page component
// -----------------------------------------------------------------------------

function MaintenancePage() {
  const user = getUser();
  const primaryRole = getUserRoleLabel(user);
  
  // Determine user role for conditional rendering
  // Uses strict equality for type-safe comparison
  console.log("Role: ", primaryRole);
  const isLandlord = primaryRole === 'Landlord';
  const isTenant = !isLandlord;
  const [requests, setRequests] = useState(MOCK_REQUESTS);
  const [filter, setFilter] = useState('all');
  const [showNewModal, setShowNewModal] = useState(false);

  const filteredRequests = useMemo(() => {
    if (filter === 'all') return requests;
    if (filter === 'open') {
      return requests.filter(
        (r) => r.status === 'pending' || r.status === 'in_progress'
      );
    }
    if (filter === 'resolved') {
      return requests.filter((r) => r.status === 'resolved');
    }
    return requests;
  }, [filter, requests]);

  const stats = useMemo(() => {
    const total = requests.length;
    const inProgress = requests.filter((r) => r.status === 'in_progress').length;
    const pending = requests.filter((r) => r.status === 'pending').length;
    const resolved = requests.filter((r) => r.status === 'resolved').length;
    return { total, inProgress, pending, resolved };
  }, [requests]);

  const handleCreateRequest = (payload) => {
    const newRequest = {
      id: requests.length + 1,
      title: payload.title,
      description: payload.description,
      unit: 'Apt 204',
      property: 'Apt 204',
      priority: payload.priority,
      status: 'pending',
      tenantName: user?.fullName || 'You',
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
      submittedRelative: 'Just now',
      lastUpdate: 'Just now',
      resolvedAt: null,
    };

    setRequests((prev) => [newRequest, ...prev]);
    setShowNewModal(false);
  };

  const titleText = isLandlord ? 'Maintenance Management' : 'Maintenance Requests';
  const subtitleText = isLandlord
    ? 'Manage maintenance requests from tenants'
    : 'Submit and track maintenance issues';

  return (
    <AppLayout>
      <div className="mx-auto max-w-6xl space-y-6 px-4 pb-10 pt-6 md:px-6">
        {/* Header row */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              {titleText}
            </h1>
            <p className="mt-1 text-sm text-slate-500">{subtitleText}</p>

            {isTenant && (
              <div className="mt-3 inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
                Your unit: <span className="ml-1 font-semibold">Apt 204</span>
              </div>
            )}
          </div>

          {isTenant && (
            <Button
              variant="primary"
              size="md"
              icon={PlusIcon}
              onClick={() => setShowNewModal(true)}
            >
              New Request
            </Button>
          )}
        </div>

        {/* Filter + stats */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <MaintenanceFilterDropdown value={filter} onChange={setFilter} />
          </div>

          <MaintenanceStatsRow stats={stats} isLandlord={isLandlord} />
        </div>

        {/* Content */}
        {isLandlord ? (
          <LandlordRequestTable requests={filteredRequests} />
        ) : (
          <TenantRequestList requests={filteredRequests} />
        )}

        {/* New request modal (tenant only) */}
        {isTenant && showNewModal && (
          <NewMaintenanceRequestModal
            onClose={() => setShowNewModal(false)}
            onSubmit={handleCreateRequest}
          />
        )}
      </div>
    </AppLayout>
  );
}

export default MaintenancePage;
