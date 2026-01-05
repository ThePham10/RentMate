// TenantRequestList.jsx
import React, { useState } from 'react';
import { StatusPill, PriorityBadge } from './MaintenanceSharedComponents';
import MaintenanceDetailModal from './MaintenanceDetailModal';
import maintenanceService from '../../services/maintenanceService';
import { useToast } from '../../context/ToastContext';
import { EyeIcon } from '../common/GeneralIcon';


function TenantRequestList({ requests, onRequestUpdated }) {
  const [selectedRequest, setSelectedRequest] = useState(null);
  const toast = useToast();

  // Handle image deletion
  const handleDeleteImage = async (maintenanceId, imageId) => {
    try {
      // Pass the actual image UUID to the delete API
      await maintenanceService.deleteMaintenanceImage(maintenanceId, imageId);
      
      // Update the selected request's images locally
      setSelectedRequest(prev => {
        if (!prev) return null;
        const updatedImages = (prev.images || []).filter(img => img.id !== imageId);
        const updatedImageUrls = updatedImages.map(img => img.url || img.imageUrl);
        return { ...prev, images: updatedImages, imageUrls: updatedImageUrls };
      });
      
      // Notify parent to refresh the list if needed
      if (onRequestUpdated) {
        onRequestUpdated();
      }
      
      toast.success('Image deleted successfully');
    } catch (error) {
      console.error('Failed to delete image:', error);
      toast.error('Failed to delete image. Please try again.');
      throw error;
    }
  };

  // Handle image upload
  const handleUploadImages = async (maintenanceId, files) => {
    try {
      await maintenanceService.uploadMaintenanceImages(maintenanceId, files);
      
      // Notify parent to refresh the list which will update the request with new images
      if (onRequestUpdated) {
        onRequestUpdated();
      }
      
      // Close and re-fetch to get updated images
      // For now, just close and let parent handle refresh
      setSelectedRequest(null);
      toast.success('Images uploaded successfully');
    } catch (error) {
      console.error('Failed to upload images:', error);
      if (error?.response?.status === 413 || error?.status === 413) {
        toast.error('Images are too large. Maximum upload size is 10MB.');
      } else {
        toast.error('Failed to upload images. Please try again.');
      }
      throw error;
    }
  };

  if (requests.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm text-center">
        <p className="text-slate-500">No maintenance requests found. Click "New Request" to submit one.</p>
      </section>
    );
  }

  return (
    <>
      <section className="space-y-3">
        {requests.map((req) => (
          <article
            key={req.id}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-5 hover:border-slate-300 transition-colors"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-semibold text-slate-900 md:text-base">
                    {req.title || 'Untitled Request'}
                  </h2>
                </div>
                <p className="text-sm text-slate-600 line-clamp-2">
                  {req.description}
                </p>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span>
                    <span className="font-medium text-slate-600">Property:</span>{' '}
                    {req.propertyTitle || 'Unknown property'}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-stretch gap-2 md:items-end">
                <StatusPill status={req.status} />
                <button
                  type="button"
                  onClick={() => setSelectedRequest(req)}
                  className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors self-end"
                  title="View Details"
                >
                  <EyeIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Detail Modal */}
      <MaintenanceDetailModal
        request={selectedRequest}
        isOpen={!!selectedRequest}
        onClose={() => setSelectedRequest(null)}
        isLandlord={false}
        onDeleteImage={handleDeleteImage}
        onUploadImages={handleUploadImages}
        canEditImages={true}
      />
    </>
  );
}

export default TenantRequestList;
