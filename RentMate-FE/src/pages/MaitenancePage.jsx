// MaintenancePage.jsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import AppLayout from '../components/common/AppLayout';
import Button from '../components/common/Button';

import {
  TenantRequestList,
  LandlordRequestTable,
  MaintenanceStatsRow,
  MaintenanceFilterDropdown,
  NewMaintenanceRequestModal,
} from '../components/maintenance';
import { PlusIcon} from '../components/common/GeneralIcon';
import { getUserRoleLabel } from '../utils/constants';
import { useAuth } from '../context/AuthContext';
import maintenanceService from '../services/maintenanceService';
import { useToast } from '../context/ToastContext';
import { notifyMaintenanceCreated, notifyMaintenanceCompleted } from '../components/notification';
import propertyService from '../services/propertyService';
import leaseService from '../services/leaseService';

// -----------------------------------------------------------------------------
// Helper functions
// -----------------------------------------------------------------------------

/**
 * Transform API response to component-friendly format
 * API returns: id, propertyID, description, status, imageUrls, images
 */
const transformRequest = (request) => {
  // Extract a title from description (first line or first 50 chars)
  const descriptionText = request.description || '';
  const firstLine = descriptionText.split('\n')[0];
  const title = firstLine.length > 50 ? firstLine.substring(0, 50) + '...' : firstLine;
  
  // Map status from API (e.g., "PENDING", "IN_PROGRESS", "DONE") to UI format
  const statusMap = {
    'PENDING': 'pending',
    'IN_PROGRESS': 'in_progress',
    'DONE': 'resolved',
    'RESOLVED': 'resolved',
  };
  const normalizedStatus = statusMap[request.status?.toUpperCase()] || request.status?.toLowerCase()?.replace(' ', '_') || 'pending';
  
  return {
    id: request.id,
    title: title || 'Maintenance Request',
    description: descriptionText,
    property: request.propertyID || 'N/A',
    propertyId: request.propertyID,
    status: normalizedStatus,
    imageUrls: request.imageUrls || [],
    images: request.images || [],
  };
};

// -----------------------------------------------------------------------------
// Main page component
// -----------------------------------------------------------------------------

function MaintenancePage() {
  const { user, userID} = useAuth();
  const toast = useToast();
  const primaryRole = getUserRoleLabel(user);

  // Determine user role for conditional rendering
  // Landlord and Property Manager share the same view
  const isLandlordOrManager = primaryRole === 'Landlord' || primaryRole === 'Property Manager';
  const isTenant = primaryRole === 'Tenant';

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filter, setFilter] = useState('all');
  const [showNewModal, setShowNewModal] = useState(false);

  // Fetch maintenance requests based on user role
  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      let data;
      if (isLandlordOrManager) {
        data = await maintenanceService.getLandlordMaintenanceRequests(userID);
      } else {
        data = await maintenanceService.getTenantMaintenanceRequests(userID);
      }
      const formattedRequests = Array.isArray(data) 
        ? data.map(transformRequest) 
        : [];
      setRequests(formattedRequests);
    } catch (error) {
      console.error('Failed to fetch maintenance requests:', error);
      toast.error('Failed to load maintenance requests');
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [isLandlordOrManager, userID, toast]);

  useEffect(() => {
    if (userID) {
      fetchRequests();
    }
  }, [fetchRequests, userID]);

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
    const resolved = requests.filter((r) => r.status === 'resolved' || r.status === 'done').length;
    return { total, inProgress, pending, resolved };
  }, [requests]);

  // Handle creating a new maintenance request
  const handleCreateRequest = async (payload) => {
    setIsSubmitting(true);
    try {
      // API only accepts propertyID and description
      // Combine title and description for the description field
      const fullDescription = payload.title 
        ? `${payload.title}\n\n${payload.description}` 
        : payload.description;
      
      const requestData = {
        propertyID: payload.propertyId,
        description: fullDescription,
      };

      const createdRequest = await maintenanceService.createMaintenanceRequest(requestData);
      
      // If images were provided, upload them
      if (payload.images && payload.images.length > 0 && createdRequest?.id) {
        const formData = new FormData();
        payload.images.forEach((image) => {
          formData.append('images', image);
        });
        await maintenanceService.uploadMaintenanceImages(createdRequest.id, formData);
      }

      // Send notification to landlord/manager about new maintenance request
      // Note: Backend also sends this notification, but we add frontend fallback
      try {
        const property = await propertyService.getPropertyById(payload.propertyId);
        if (property?.landlordID) {
          notifyMaintenanceCreated(property.landlordID, {
            propertyId: payload.propertyId,
            description: fullDescription,
          });
        }
        // Also notify property manager if different from landlord
        if (property?.managerId && property.managerId !== property.landlordID) {
          notifyMaintenanceCreated(property.managerId, {
            propertyId: payload.propertyId,
            description: fullDescription,
          });
        }
      } catch (notifyError) {
        console.error('Failed to send maintenance notification:', notifyError);
      }

      toast.success('Maintenance request submitted successfully!');
      setShowNewModal(false);
      fetchRequests(); // Refresh the list
    } catch (error) {
      console.error('Failed to create maintenance request:', error);
      toast.error('Failed to submit maintenance request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle completing/resolving a maintenance request (landlord only)
  const handleCompleteRequest = async (requestId) => {
    try {
      const completedRequest = await maintenanceService.completeMaintenanceRequest(requestId);
      
      // Send notification to tenant about completed maintenance
      // Note: Backend also sends this notification, but we add frontend fallback
      try {
        // Get the request details to find the property and then the tenant
        const request = requests.find(r => r.id === requestId);
        if (request?.propertyId) {
          const property = await propertyService.getPropertyById(request.propertyId);
          // Get active lease for the property to find tenant
          const leases = await leaseService.getPropertyLeases(request.propertyId);
          const activeLease = leases?.find(l => l.status === 'ACTIVE');
          if (activeLease?.tenantID || activeLease?.tenantId) {
            notifyMaintenanceCompleted(activeLease.tenantID || activeLease.tenantId, {
              requestId: requestId,
              propertyTitle: property?.title,
            });
          }
        }
      } catch (notifyError) {
        console.error('Failed to send maintenance completion notification:', notifyError);
      }
      
      toast.success('Maintenance request marked as completed!');
      fetchRequests(); // Refresh the list
    } catch (error) {
      console.error('Failed to complete maintenance request:', error);
      toast.error('Failed to complete request. Please try again.');
    }
  };

  const titleText = isLandlordOrManager ? 'Maintenance Management' : 'Maintenance Requests';
  const subtitleText = isLandlordOrManager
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

          <MaintenanceStatsRow stats={stats} isLandlord={isLandlordOrManager} />
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
            <span className="ml-3 text-slate-600">Loading requests...</span>
          </div>
        ) : isLandlordOrManager ? (
          <LandlordRequestTable 
            requests={filteredRequests} 
            onCompleteRequest={handleCompleteRequest}
          />
        ) : (
          <TenantRequestList requests={filteredRequests} />
        )}

        {/* New request modal (tenant only) */}
        {isTenant && showNewModal && (
          <NewMaintenanceRequestModal
            onClose={() => setShowNewModal(false)}
            onSubmit={handleCreateRequest}
            isSubmitting={isSubmitting}
          />
        )}
      </div>
    </AppLayout>
  );
}

export default MaintenancePage;
