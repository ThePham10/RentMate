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

// -----------------------------------------------------------------------------
// Helper functions
// -----------------------------------------------------------------------------

/**
 * Transform API response to component-friendly format
 * API returns: id, propertyID, title, description, priority, status, createdAt, updatedAt, imageUrls, images
 */
const transformRequest = (request) => {
  
  // Map status from API (e.g., "PENDING", "IN_PROGRESS", "DONE") to UI format
  const statusMap = {
    'PENDING': 'pending',
    'DONE': 'resolved',
  };
  const normalizedStatus = statusMap[request.status?.toUpperCase()] || request.status?.toLowerCase()?.replace(' ', '_') || 'pending';
  
  return {
    id: request.id,
    title: 'Maintenance Request',
    description: request.description,
    property: request.property,
    propertyId: request.propertyID,
    propertyTitle: request.propertyTitle || request.property?.title || 'Unknown Property',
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
  const isLandlord = primaryRole === 'Landlord';
  const isManager = primaryRole === 'Property Manager';
  const isLandlordOrManager = isLandlord || isManager;
  const isTenant = primaryRole === 'Tenant';

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filter, setFilter] = useState('all');
  const [showNewModal, setShowNewModal] = useState(false);

  // Fetch maintenance requests based on user role
  const fetchRequests = useCallback(async () => {
    if (!userID) return;
    
    setLoading(true);
    try {
      let data;
      if (isLandlord) {
        // Use landlord-specific endpoint
        data = await maintenanceService.getLandlordMaintenanceRequests();
      } else if (isManager) {
        // Use manager-specific endpoint
        data = await maintenanceService.getManagerMaintenanceRequests();
      } else {
        // Tenant
        data = await maintenanceService.getTenantMaintenanceRequests();
      }
      
      // Format maintenance requests with property details
      const dataWithProperties = await maintenanceService.formatMaintenance(
        Array.isArray(data) ? data : []
      );
      
      const formattedRequests = dataWithProperties.map(transformRequest);
      setRequests(formattedRequests);
    } catch (error) {
      console.error('Failed to fetch maintenance requests:', error);
      setRequests([]);
      return { error: true };
    } finally {
      setLoading(false);
    }
    return { error: false };
  }, [isLandlord, isManager, userID]);

  // Initial fetch on mount
  useEffect(() => {
    const loadData = async () => {
      const result = await fetchRequests();
      if (result?.error) {
        toast.error('Failed to load maintenance requests');
      }
    };
    loadData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userID, isLandlord, isManager]);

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
      const requestData = {
        propertyID: payload.propertyId,
        description: payload.description,
      };

      const createdRequest = await maintenanceService.createMaintenanceRequest(requestData);
      
      // If images were provided, upload them
      if (payload.images && payload.images.length > 0 && createdRequest?.id) {
        const formData = new FormData();
        payload.images.forEach((image) => {
          formData.append('images', image);
        });
        
        try {
          await maintenanceService.uploadMaintenanceImages(createdRequest.id, formData);
        } catch (uploadError) {
          // Check for payload too large error (413)
          if (uploadError?.response?.status === 413 || uploadError?.status === 413) {
            toast.error('Images are too large. Maximum upload size is 10MB. Request created without images.');
          } else {
            toast.warning('Request created, but failed to upload images. You can add them later.');
          }
          console.error('Failed to upload images:', uploadError);
        }
      }

      // Backend handles notification creation - commented out frontend fallback
      // try {
      //   const property = await propertyService.getPropertyById(payload.propertyId);
      //   if (property?.landlordID) {
      //     notifyMaintenanceCreated(property.landlordID, {
      //       propertyId: payload.propertyId,
      //       description: payload.description,
      //     });
      //   }
      //   // Also notify property manager if different from landlord
      //   if (property?.managerId && property.managerId !== property.landlordID) {
      //     notifyMaintenanceCreated(property.managerId, {
      //       propertyId: payload.propertyId,
      //       description: payload.description,
      //     });
      //   }
      // } catch (notifyError) {
      //   console.error('Failed to send maintenance notification:', notifyError);
      // }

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
      await maintenanceService.completeMaintenanceRequest(requestId);
      
      // Backend handles notification creation - commented out frontend fallback
      // try {
      //   // Get the request details to find the property and then the tenant
      //   const request = requests.find(r => r.id === requestId);
      //   if (request?.propertyId) {
      //     const property = await propertyService.getPropertyById(request.propertyId);
      //     // Get active lease for the property to find tenant
      //     const leases = await leaseService.getPropertyLeases(request.propertyId);
      //     const activeLease = leases?.find(l => l.status === 'ACTIVE');
      //     if (activeLease?.tenantID || activeLease?.tenantId) {
      //       notifyMaintenanceCompleted(activeLease.tenantID || activeLease.tenantId, {
      //         requestId: requestId,
      //         propertyTitle: property?.title,
      //       });
      //     }
      //   }
      // } catch (notifyError) {
      //   console.error('Failed to send maintenance completion notification:', notifyError);
      // }
      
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
          <TenantRequestList 
            requests={filteredRequests} 
            onRequestUpdated={fetchRequests}
          />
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
