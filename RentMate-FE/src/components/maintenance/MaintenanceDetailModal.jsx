// MaintenanceDetailModal.jsx
import React, { useState, useRef } from 'react';
import Button from '../common/Button';
import { StatusPill } from './MaintenanceSharedComponents';
import { XIcon, PlusIcon } from '../common/GeneralIcon';

/**
 * Modal to display maintenance request details including images
 * @param {Object} request - The maintenance request object
 * @param {boolean} isOpen - Whether the modal is open
 * @param {Function} onClose - Callback to close the modal
 * @param {boolean} isLandlord - Whether the user is a landlord
 * @param {Function} onComplete - Callback to complete the request (landlord only)
 * @param {Function} onDeleteImage - Callback to delete an image (tenant only)
 * @param {boolean} canEditImages - Whether user can delete images
 */
const MAX_MAINTENANCE_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB per file
const MAX_TOTAL_UPLOAD_SIZE = 10 * 1024 * 1024; // 10MB total

function MaintenanceDetailModal({ 
  request, 
  isOpen, 
  onClose, 
  isLandlord, 
  onComplete,
  onDeleteImage,
  onUploadImages,
  canEditImages = false 
}) {
  const [selectedImage, setSelectedImage] = useState(null);
  const [completing, setCompleting] = useState(false);
  const [deletingImageIndex, setDeletingImageIndex] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const fileInputRef = useRef(null);

  if (!isOpen || !request) return null;

  const handleComplete = async () => {
    if (!onComplete) return;
    setCompleting(true);
    try {
      await onComplete(request.id);
      onClose();
    } catch {
      // Error handled by parent
    } finally {
      setCompleting(false);
    }
  };

  const handleDeleteImage = async (image, index) => {
    if (!onDeleteImage) return;
    setDeletingImageIndex(index);
    try {
      // Pass the image ID (UUID) to the delete function
      await onDeleteImage(request.id, image.id);
    } catch {   
      // Error handled by parent
    } finally {
      setDeletingImageIndex(null);
    }
  };

  // Handle file selection for upload
  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadError(null);

    const currentImageCount = images.length;
    const remainingSlots = MAX_MAINTENANCE_IMAGES - currentImageCount;

    if (remainingSlots <= 0) {
      setUploadError(`Maximum of ${MAX_MAINTENANCE_IMAGES} images allowed.`);
      e.target.value = '';
      return;
    }

    const allowableFiles = files.slice(0, remainingSlots);
    const validFiles = [];
    let totalSize = 0;

    for (const file of allowableFiles) {
      if (!file.type.startsWith('image/')) {
        setUploadError(`File "${file.name}" is not an image.`);
        continue;
      }
      if (file.size > MAX_IMAGE_SIZE) {
        setUploadError(`File "${file.name}" exceeds 5MB limit.`);
        continue;
      }
      if (totalSize + file.size > MAX_TOTAL_UPLOAD_SIZE) {
        setUploadError('Total upload size exceeds 10MB limit.');
        break;
      }
      totalSize += file.size;
      validFiles.push(file);
    }

    if (validFiles.length > 0 && onUploadImages) {
      setUploading(true);
      try {
        await onUploadImages(request.id, validFiles);
        setUploadError(null);
      } catch {
        // Error handled by parent
      } finally {
        setUploading(false);
      }
    }

    e.target.value = '';
  };

  // Use images array (with id and url) if available, fallback to imageUrls
  const images = (request.images && request.images.length > 0) 
    ? request.images.map(img => ({ id: img.id, url: img.url || img.imageUrl }))
    : (request.imageUrls || []).map((url) => ({ id: null, url }));
  const canComplete = isLandlord && request.status !== 'resolved' && request.status !== 'done';
  // Allow image editing only for tenants with pending requests
  const showDeleteButtons = canEditImages && !isLandlord && request.status === 'pending';
  const showUploadButton = canEditImages && !isLandlord && request.status === 'pending' && images.length < MAX_MAINTENANCE_IMAGES;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-slate-900">
              Maintenance Request Details
            </h2>
            <StatusPill status={request.status} />
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Title & Description */}
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">Title</h3>
              <p className="text-base font-semibold text-slate-900">{request.title}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">Description</h3>
              <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                {request.description}
              </p>
            </div>
          </div>

          {/* Property Info */}
          {request.propertyTitle && (
            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">Property</h3>
              <p className="text-sm text-slate-900">{request.propertyTitle}</p>
            </div>
          )}

          {/* Images Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-slate-500">
                Attached Images {images.length > 0 && `(${images.length}/${MAX_MAINTENANCE_IMAGES})`}
              </h3>
              {showUploadButton && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-primary-600 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {uploading ? (
                      <>
                        <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Uploading...
                      </>
                    ) : (
                      <>
                        <PlusIcon className="h-3.5 w-3.5" />
                        Add Images
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
            {uploadError && (
              <p className="text-xs text-rose-500 mb-2">{uploadError}</p>
            )}
            {images.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {images.map((image, idx) => (
                  <div key={image.id || idx} className="relative group">
                    <button
                      onClick={() => setSelectedImage(image.url)}
                      className="aspect-square w-full rounded-lg overflow-hidden border border-slate-200 hover:border-primary-400 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <img
                        src={image.url}
                        alt={`Maintenance image ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                    {/* Delete button overlay */}
                    {showDeleteButtons && image.id && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteImage(image, idx);
                        }}
                        disabled={deletingImageIndex === idx}
                        className="absolute top-1 right-1 p-1.5 bg-rose-500 hover:bg-rose-600 text-white rounded-full shadow-md transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label="Delete image"
                      >
                        {deletingImageIndex === idx ? (
                          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                        ) : (
                          <XIcon className="h-4 w-4" />
                        )}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div 
                className={`text-center py-8 bg-slate-50 rounded-lg border border-dashed border-slate-300 ${showUploadButton ? 'cursor-pointer hover:border-primary-400 hover:bg-primary-50/50 transition-colors' : ''}`}
                onClick={showUploadButton ? () => fileInputRef.current?.click() : undefined}
              >
                <svg
                  className="w-10 h-10 mx-auto text-slate-300 mb-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <p className="text-sm text-slate-500">
                  {showUploadButton ? 'No images attached. Click to add images.' : 'No images attached'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Close
          </Button>
          {canComplete && (
            <Button
              variant="primary"
              onClick={handleComplete}
              disabled={completing}
              className="flex-1"
            >
              {completing ? 'Completing...' : 'Mark as Complete'}
            </Button>
          )}
        </div>
      </div>

      {/* Image Lightbox */}
      {selectedImage && (
        <div 
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white bg-black/50 hover:bg-black/70 rounded-lg transition-colors"
          >
            <XIcon className="h-6 w-6" />
          </button>
          <img
            src={selectedImage}
            alt="Full size maintenance"
            className="max-w-full max-h-full object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}

export default MaintenanceDetailModal;
