import React, { useState, useRef, useEffect } from 'react';
import Input from '../common/Input';
import Button from '../common/Button';
import Select from '../common/Select';
import {
  XIcon,
  PaperclipIcon,
  UploadIcon,
  SendIcon,
} from '../common/GeneralIcon';
import leaseService from '../../services/leaseService';

const MAX_MAINTENANCE_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB per file
const MAX_TOTAL_UPLOAD_SIZE = 10 * 1024 * 1024; // 10MB total

function NewMaintenanceRequestModal({ onClose, onSubmit, isSubmitting = false }) {
  const [values, setValues] = useState({
    title: '',
    description: '',
    propertyId: '',
  });
  const [errors, setErrors] = useState({});
  const [selectedImages, setSelectedImages] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loadingProperties, setLoadingProperties] = useState(true);
  const fileInputRef = useRef(null);

  // Fetch tenant's properties from their leases
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const leases = await leaseService.getTenantLeases();
        if (Array.isArray(leases) && leases.length > 0) {
          const propertyOptions = leases.map((lease) => ({
            id: lease.property.id ,
            name: lease.property.title || `Property ${lease.property.id?.substring(0, 8)}`,
          }));
          setProperties(propertyOptions);
          // Auto-select first property if only one
          if (propertyOptions.length === 1) {
            setValues((prev) => ({ ...prev, propertyId: propertyOptions[0].id }));
          }
        }
      } catch (error) {
        console.error('Failed to fetch tenant properties:', error);
      } finally {
        setLoadingProperties(false);
      }
    };
    fetchProperties();
  }, []);

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  // Handle image file selection
  const handleImageFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = MAX_MAINTENANCE_IMAGES - selectedImages.length;

    if (remainingSlots <= 0) {
      setErrors((prev) => ({
        ...prev,
        images: `Maximum of ${MAX_MAINTENANCE_IMAGES} images allowed.`,
      }));
      e.target.value = '';
      return;
    }

    const allowableFiles = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      setErrors((prev) => ({
        ...prev,
        images: `Only ${remainingSlots} more image(s) can be added.`,
      }));
    }

    // Process each file
    const newImages = [];
    let validFileCount = 0;
    
    // Calculate current total size
    const currentTotalSize = selectedImages.reduce((sum, img) => sum + (img.file?.size || 0), 0);
    let addedSize = 0;

    allowableFiles.forEach((file) => {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setErrors((prev) => ({
          ...prev,
          images: `File "${file.name}" is not an image.`,
        }));
        return;
      }

      // Validate file size
      if (file.size > MAX_IMAGE_SIZE) {
        setErrors((prev) => ({
          ...prev,
          images: `File "${file.name}" exceeds 5MB limit.`,
        }));
        return;
      }
      
      // Validate total upload size
      if (currentTotalSize + addedSize + file.size > MAX_TOTAL_UPLOAD_SIZE) {
        setErrors((prev) => ({
          ...prev,
          images: `Total upload size would exceed 10MB limit. Please use smaller images.`,
        }));
        return;
      }
      
      addedSize += file.size;
      validFileCount++;

      // Create preview URL
      const reader = new FileReader();
      reader.onload = (event) => {
        newImages.push({
          file,
          preview: event.target.result,
          name: file.name,
        });

        // Update state after all valid files are read
        if (newImages.length === validFileCount) {
          setSelectedImages((prev) =>
            [...prev, ...newImages].slice(0, MAX_MAINTENANCE_IMAGES)
          );
          // Clear image errors if we successfully added images
          setErrors((prev) => {
            const { images: _images, ...rest } = prev;
            return rest;
          });
        }
      };
      reader.readAsDataURL(file);
    });

    // Reset file input
    e.target.value = '';
  };

  // Remove selected image
  const removeSelectedImage = (index) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Trigger file input click
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const validate = () => {
    const nextErrors = {};
    if (!values.title.trim()) nextErrors.title = 'Please enter a title';
    if (!values.description.trim()) {
      nextErrors.description = 'Please describe the issue';
    }
    if (!values.propertyId) {
      nextErrors.propertyId = 'Please select a property';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    // Include images in the submission
    onSubmit({
      ...values,
      images: selectedImages.map((img) => img.file),
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 px-3">
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            New Maintenance Request
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 transition hover:text-slate-600"
          >
            <span className="sr-only">Close</span>
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4">
          {/* Property Selection */}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Property
            </label>
            {loadingProperties ? (
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
                Loading properties...
              </div>
            ) : properties.length === 0 ? (
              <p className="text-sm text-slate-500">No active leases found. Please contact support.</p>
            ) : (
              <select
                name="propertyId"
                value={values.propertyId}
                onChange={handleChange('propertyId')}
                className={`input-field ${errors.propertyId ? 'input-error' : ''}`}
              >
                <option value="">Select a property</option>
                {properties.map((property) => (
                  <option key={property.id} value={property.id}>
                    {property.name}
                  </option>
                ))}
              </select>
            )}
            {errors.propertyId && (
              <p className="mt-1 text-xs text-rose-600">{errors.propertyId}</p>
            )}
          </div>

          <Input
            label="Title"
            name="title"
            placeholder="Brief issue title (e.g., Leaking faucet)"
            value={values.title}
            onChange={handleChange('title')}
            error={errors.title}
          />

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              name="description"
              className={`input-field min-h-[120px] resize-none ${
                errors.description ? 'input-error' : ''
              }`}
              placeholder="Describe the issue, affected area, and any access instructions"
              value={values.description}
              onChange={handleChange('description')}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.description}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Upload Images
            </label>
            
            {/* Hidden file input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageFileSelect}
              accept="image/*"
              multiple
              className="hidden"
            />
            
            {/* Image preview grid */}
            {selectedImages.length > 0 && (
              <div className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {selectedImages.map((img, index) => (
                  <div
                    key={index}
                    className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-white"
                  >
                    <img
                      src={img.preview}
                      alt={img.name}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeSelectedImage(index)}
                      className="absolute right-1 top-1 rounded-full bg-slate-900/70 p-1 text-white opacity-0 transition-opacity hover:bg-slate-900 group-hover:opacity-100"
                    >
                      <XIcon className="h-3 w-3" />
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 truncate bg-slate-900/60 px-1 py-0.5 text-[10px] text-white">
                      {img.name}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* Upload button and info */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <PaperclipIcon className="h-4 w-4" />
                <span>
                  {selectedImages.length > 0
                    ? `${selectedImages.length}/${MAX_MAINTENANCE_IMAGES} images selected`
                    : 'Attach photos (optional)'}
                </span>
              </div>
              {selectedImages.length < MAX_MAINTENANCE_IMAGES && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={UploadIcon}
                  onClick={handleUploadClick}
                >
                  {selectedImages.length > 0 ? 'Add More' : 'Upload'}
                </Button>
              )}
            </div>
            
            {/* Image size/format hint */}
            <p className="mt-2 text-xs text-slate-400">
              Max {MAX_MAINTENANCE_IMAGES} images, 5MB each. Supported: JPG, PNG, GIF
            </p>
            
            {/* Image error message */}
            {errors.images && (
              <p className="mt-1 text-xs text-rose-600">{errors.images}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="text-sm font-medium text-slate-600 hover:text-slate-800 disabled:opacity-50"
            >
              Cancel
            </button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              icon={SendIcon}
              disabled={isSubmitting || loadingProperties || properties.length === 0}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Request'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default NewMaintenanceRequestModal;
