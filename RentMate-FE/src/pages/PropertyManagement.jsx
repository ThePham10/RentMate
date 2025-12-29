
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AppLayout from '../components/common/AppLayout';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import propertyService from '../services/propertyService';
import amenityService from '../services/amenityService';
import { formatPrice } from '../utils/constants';
import {
  PROPERTY_TYPE_OPTIONS,
  PROPERTY_AMENITY_OPTIONS,
  getStatusColor,
  getStatusLabel,
  MIN_PROPERTY_PRICE,
  MAX_AMENITIES,
  MAX_PROPERTY_IMAGES,
  VALIDATION_RULES
} from '../utils/constants';
import { validateAddress, formatAddress, parseAddress } from '../utils/addressHelper';
import PropertyFilters from '../components/common/PropertyFilters';

const normalizePropertyImages = (propertyPayload = {}) => {
  const { images, imageUrls } = propertyPayload;

  if (Array.isArray(images) && images.length > 0) {
    return images.map((image, index) => {
      const derivedId = image.id ?? image.imageId ?? image.propertyImageId ?? image.uuid ?? null;
      const normalizedUrl = image.url || image.imageUrl || image.imageURL || image.link || null;
      const clientKey = image.clientKey || derivedId || `image-${index}`;
      return {
        ...image,
        id: derivedId,
        url: normalizedUrl,
        clientKey
      };
    });
  }

  if (Array.isArray(imageUrls) && imageUrls.length > 0) {
    return imageUrls.map((url, index) => ({
      url,
      clientKey: `url-${index}`
    }));
  }

  return [];
};

const PropertyManagement = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [properties, setProperties] = useState([]);
  const [filteredProperties, setFilteredProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Unified filter state
  const [filters, setFilters] = useState({
    searchTerm: '',
    propertyType: 'ALL',
    availability: 'ALL',
    minPrice: '',
    maxPrice: '',
  });

  // Form states
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'HOUSE',
    streetNumber: '',
    streetName: '',
    ward: '',
    district: '',
    city: '',
    price: '',
    status: 'NOT_RENTED',
    amenities: [],
    images: []
  });

  const [formErrors, setFormErrors] = useState({});
  const [setAvailableAmenities] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPropertyDetailsLoading, setIsPropertyDetailsLoading] = useState(false);

  // Image management states
  const [selectedImages, setSelectedImages] = useState([]);
  const [imagesToDelete, setImagesToDelete] = useState([]);
  const [imagesToReplace, setImagesToReplace] = useState({});


  // Restrict access to landlords and property managers
  useEffect(() => {
    if (!user) return;
    const hasAccess = user.roles?.includes('ROLE_LANDLORD') || user.roles?.includes('ROLE_PROPERTY_MANAGER');
    if (!hasAccess) {
      navigate('/landlord/dashboard');
    }
  }, [user, navigate]);

  // Fetch properties when the authenticated user is available
  const fetchProperties = useCallback(async () => {
    if (!user) {
      return;
    }

    try {
      setLoading(true);

      // Determine which API to call based on user role
      const isLandlord = user.roles?.includes('ROLE_LANDLORD');
      const isManager = user.roles?.includes('ROLE_PROPERTY_MANAGER');

      let landlordProperties = [];

      if (isLandlord) {
        // Use landlord-specific API
        landlordProperties = await propertyService.getMyLandlordProperties();
      } else if (isManager) {
        // Use manager-specific API
        landlordProperties = await propertyService.getMyManagerProperties();
      } else {
        // Fallback to generic API
        landlordProperties = await propertyService.getMyProperties();
      }

      setProperties(Array.isArray(landlordProperties) ? landlordProperties : []);
    } catch (error) {
      console.error('Failed to fetch properties:', error);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setProperties([]);
      setFilteredProperties([]);
      setLoading(false);
      return;
    }

    fetchProperties();
  }, [user, fetchProperties]);

  useEffect(() => {
    fetchAmenities();
  }, []);

  // Fetch available amenities
  const fetchAmenities = async () => {
    try {
      const data = await amenityService.getAllAmenities();
      setAvailableAmenities(data || []);
    } catch (error) {
      console.error('Failed to fetch amenities:', error);
      // Fallback to static options if API fails
      setAvailableAmenities(PROPERTY_AMENITY_OPTIONS.map(opt => ({ name: opt.value })));
    }
  };

  // Apply filters
  useEffect(() => {
    applyFilters();
  }, [properties, filters]);

  const applyFilters = () => {
    let filtered = [...properties];

    // Availability/Status 
    if (filters.availability !== 'ALL') {
      filtered = filtered.filter(prop => prop.status === filters.availability);
    }
    if (filters.propertyType !== 'ALL') {
      filtered = filtered.filter(prop =>
        (prop.type || '').toUpperCase() === filters.propertyType.toUpperCase()
      );
    }
    //  Price Range
    if (filters.minPrice) {
      filtered = filtered.filter(prop => prop.price >= parseInt(filters.minPrice));
    }
    if (filters.maxPrice) {
      filtered = filtered.filter(prop => prop.price <= parseInt(filters.maxPrice));
    }
    // Search (title, address, city)
    if (filters.searchTerm.trim()) {
      const term = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(prop =>
        prop.title?.toLowerCase().includes(term) ||
        prop.address?.toLowerCase().includes(term) ||
        prop.city?.toLowerCase().includes(term)
      );
    }
    setFilteredProperties(filtered);
  };

  // Handle filter change from PropertyFilters
  const handleFilterChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      searchTerm: '',
      propertyType: 'ALL',
      availability: 'ALL',
      minPrice: '',
      maxPrice: '',
    });
  };

  // Handle image file selection
  const handleImageFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const existingImageCount = modalMode === 'edit' ? (selectedProperty?.images?.length || 0) : 0;
    const effectiveExisting = Math.max(existingImageCount - imagesToDelete.length, 0);
    const remainingSlots = Math.max(MAX_PROPERTY_IMAGES - (effectiveExisting + selectedImages.length), 0);

    if (remainingSlots <= 0) {
      toast.warning(`Maximum of ${MAX_PROPERTY_IMAGES} images reached. Delete or replace existing images before adding more.`);
      e.target.value = '';
      return;
    }

    const allowableFiles = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      toast.warning(`Only ${remainingSlots} more image(s) can be added. Extra files were ignored.`);
    }

    // Process each file
    const newImages = [];
    allowableFiles.forEach(file => {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error(`File "${file.name}" is not an image. Skipping.`);
        return;
      }

      // Validate file size (5MB max)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        toast.error(`File "${file.name}" exceeds 5MB limit. Skipping.`);
        return;
      }

      // Create preview URL
      const reader = new FileReader();
      reader.onload = (event) => {
        newImages.push({
          file,
          preview: event.target.result,
          name: file.name
        });

        // Update state after all files are read
        if (newImages.length === allowableFiles.length) {
          setSelectedImages(prev => [...prev, ...newImages].slice(0, MAX_PROPERTY_IMAGES));
        }
      };
      reader.readAsDataURL(file);
    });

    // Reset file input
    e.target.value = '';
  };

  // Remove selected image before upload
  const removeSelectedImage = (index) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  // Mark existing image for deletion
  const handleMarkImageDelete = (imageId) => {
    const normalizedId = String(imageId);
    setImagesToDelete(prev => (prev.includes(normalizedId) ? prev : [...prev, normalizedId]));
    setImagesToReplace(prev => {
      if (!prev[normalizedId]) {
        return prev;
      }
      const updated = { ...prev };
      delete updated[normalizedId];
      return updated;
    });
  };

  // Unmark image from deletion
  const handleUnmarkImageDelete = (imageId) => {
    const normalizedId = String(imageId);
    setImagesToDelete(prev => prev.filter(id => id !== normalizedId));
  };

  const handleReplaceFileSelection = (imageId, file) => {
    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file.');
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error('Images must be smaller than 5MB.');
      return;
    }

    const normalizedId = String(imageId);
    const reader = new FileReader();
    reader.onload = (event) => {
      setImagesToReplace(prev => ({
        ...prev,
        [normalizedId]: {
          targetId: imageId,
          file,
          preview: event.target?.result,
          name: file.name
        }
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleReplaceInputChange = (imageId, event) => {
    const file = event.target.files?.[0];
    handleReplaceFileSelection(imageId, file);
    event.target.value = '';
  };

  const handleClearImageReplacement = (imageId) => {
    const normalizedId = String(imageId);
    setImagesToReplace(prev => {
      if (!prev[normalizedId]) {
        return prev;
      }
      const updated = { ...prev };
      delete updated[normalizedId];
      return updated;
    });
  };

  const openCreateModal = () => {
    setModalMode('create');
    setSelectedProperty(null);
    setFormData({
      title: '',
      description: '',
      type: 'HOUSE',
      streetNumber: '',
      streetName: '',
      ward: '',
      district: '',
      city: '',
      price: '',
      status: 'NOT_RENTED',
      amenities: []
    });
    setFormErrors({});
    setSelectedImages([]); // Reset selected images
    setImagesToDelete([]); // Reset images marked for deletion
    setImagesToReplace({});
    setIsPropertyDetailsLoading(false);
    setIsModalOpen(true);
  };

  const openEditModal = useCallback(async (property) => {
    if (!property) {
      return;
    }

    setModalMode('edit');
    const initialImages = normalizePropertyImages(property);
    const imageIdByUrl = new Map();
    initialImages.forEach(img => {
      if (img?.url && img?.id) {
        imageIdByUrl.set(img.url, img.id);
      }
    });
    setSelectedProperty({
      ...property,
      images: initialImages,
      imageUrls: property.imageUrls || property.images?.map(img => img.url).filter(Boolean) || []
    });
    setFormData(prev => ({
      ...prev,
      title: property.title || '',
      description: property.description || '',
      price: property.price ? property.price.toString() : '',
      amenities: property.amenities || []
    }));
    setFormErrors({});
    setSelectedImages([]); // Reset selected images for edit
    setImagesToDelete([]); // Reset images marked for deletion
    setImagesToReplace({});
    setIsModalOpen(true);

    setIsPropertyDetailsLoading(true);
    try {
      const detailedProperty = await propertyService.getPropertyById(property.id);
      const detailedImages = normalizePropertyImages(detailedProperty);
      const sourceImages = detailedImages.length > 0 ? detailedImages : initialImages;
      const mergedImages = sourceImages.map((image, index) => {
        if (image.id) {
          return image;
        }
        if (image.url && imageIdByUrl.has(image.url)) {
          return { ...image, id: imageIdByUrl.get(image.url) };
        }
        const fallback = initialImages[index];
        if (fallback?.id) {
          return { ...image, id: fallback.id };
        }
        return image;
      });
      setSelectedProperty(prev => ({
        ...prev,
        ...detailedProperty,
        images: mergedImages,
        imageUrls: detailedProperty.imageUrls || mergedImages.map(img => img.url).filter(Boolean) || prev?.imageUrls || []
      }));
      setFormData(prev => ({
        ...prev,
        title: detailedProperty.title ?? prev.title ?? '',
        description: detailedProperty.description ?? prev.description ?? '',
        price: detailedProperty.price != null ? detailedProperty.price.toString() : prev.price,
        amenities: detailedProperty.amenities ?? prev.amenities ?? []
      }));
    } catch (error) {
      console.error('Failed to fetch property details for edit:', error);
    } finally {
      setIsPropertyDetailsLoading(false);
    }
  }, []);

  const validateForm = () => {
    const errors = {};

    // Title validation
    if (!formData.title || formData.title.trim() === '') {
      errors.title = VALIDATION_RULES.property.title.required;
    } else if (formData.title.length < 3) {
      errors.title = VALIDATION_RULES.property.title.minLength.message;
    }

    // Type validation (only for create)
    if (modalMode === 'create' && !formData.type) {
      errors.type = VALIDATION_RULES.property.type.required;
    }

    // Address validation only needed when creating properties
    if (modalMode === 'create') {
      const addressValidation = validateAddress({
        streetName: formData.streetName,
        ward: formData.ward,
        district: formData.district,
        city: formData.city
      });
      Object.assign(errors, addressValidation.errors);
    }

    // Price validation
    const price = parseInt(formData.price);
    if (!formData.price || formData.price.trim() === '') {
      errors.price = VALIDATION_RULES.property.price.required;
    } else if (isNaN(price) || price < MIN_PROPERTY_PRICE) {
      errors.price = VALIDATION_RULES.property.price.min.message;
    }

    // Amenities validation
    if (formData.amenities && formData.amenities.length > MAX_AMENITIES) {
      errors.amenities = VALIDATION_RULES.property.amenities.max.message;
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const price = parseInt(formData.price, 10);
      const trimmedTitle = formData.title.trim();
      const trimmedDescription = formData.description?.trim() || '';
      let propertyId;

      if (modalMode === 'create') {
        const payload = {
          title: trimmedTitle,
          description: trimmedDescription,
          streetNumber: formData.streetNumber?.trim() || undefined,
          streetName: formData.streetName.trim(),
          ward: formData.ward.trim(),
          district: formData.district.trim(),
          city: formData.city.trim(),
          price,
          amenities: formData.amenities?.length
            ? formData.amenities.slice(0, MAX_AMENITIES)
            : undefined,
          type: formData.type
        };

        const newProperty = await propertyService.createProperty(payload);
        propertyId = newProperty.id;
      } else if (selectedProperty?.id) {
        propertyId = selectedProperty.id;
        const updatePayload = {
          title: trimmedTitle,
          description: trimmedDescription,
          price
        };

        await propertyService.updateProperty(propertyId, updatePayload);

        const currentAmenities = Array.isArray(selectedProperty?.amenities) ? selectedProperty.amenities : [];
        const desiredAmenities = formData.amenities || [];
        const amenitiesToAdd = desiredAmenities.filter(amenity => !currentAmenities.includes(amenity));
        const amenitiesToRemove = currentAmenities.filter(amenity => !desiredAmenities.includes(amenity));

        for (const amenityName of amenitiesToAdd) {
          try {
            await propertyService.addPropertyAmenity(propertyId, amenityName);
          } catch (error) {
            console.error(`Failed to add amenity ${amenityName}:`, error);
          }
        }

        for (const amenityName of amenitiesToRemove) {
          try {
            await propertyService.removePropertyAmenity(propertyId, amenityName);
          } catch (error) {
            console.error(`Failed to remove amenity ${amenityName}:`, error);
          }
        }

        for (const imageId of imagesToDelete) {
          try {
            await propertyService.deletePropertyImage(propertyId, imageId);
          } catch (error) {
            console.error(`Failed to delete image ${imageId}:`, error);
          }
        }

        for (const [imageId, replacement] of Object.entries(imagesToReplace)) {
          if (imagesToDelete.includes(imageId)) {
            continue;
          }
          try {
            await propertyService.updatePropertyImage(propertyId, replacement.targetId ?? imageId, replacement.file);
          } catch (error) {
            console.error(`Failed to replace image ${imageId}:`, error);
            toast.error(`Failed to replace an image (${replacement.name || 'unknown file'}). Please try again.`);
          }
        }
      } else {
        throw new Error('Unable to determine property for update.');
      }

      if (selectedImages.length > 0 && propertyId) {
        try {
          const imageFiles = selectedImages.map(img => img.file);
          await propertyService.uploadPropertyImages(propertyId, imageFiles);
        } catch (error) {
          console.error('Failed to upload images:', error);
          const errorMsg = error?.message || error?.toString() || 'Unknown error';
          toast.warning(`Property saved successfully, but images failed to upload: ${errorMsg}`);
        }
      }

      toast.success(modalMode === 'create' ? 'Property created successfully!' : 'Property updated successfully!');
      setIsModalOpen(false);
      setSelectedProperty(null);
      setSelectedImages([]);
      setImagesToDelete([]);
      setImagesToReplace({});
      await fetchProperties();
    } catch (error) {
      console.error('Failed to save property:', error);
      const errorMessage = error.message || 'Failed to save property. Please check your input and try again.';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAmenityToggle = (amenityName) => {
    setFormData(prev => {
      const currentAmenities = prev.amenities || [];
      const isSelected = currentAmenities.includes(amenityName);

      if (isSelected) {
        // Remove amenity
        return { ...prev, amenities: currentAmenities.filter(a => a !== amenityName) };
      } else {
        // Add amenity (max 4)
        if (currentAmenities.length >= MAX_AMENITIES) {
          toast.warning(`Maximum ${MAX_AMENITIES} amenities allowed`);
          return prev;
        }
        return { ...prev, amenities: [...currentAmenities, amenityName] };
      }
    });
  };

  const confirmDelete = (property) => {
    setDeleteConfirm(property);
  };

  const handleDelete = async () => {
    try {
      await propertyService.deleteProperty(deleteConfirm.id);
      setDeleteConfirm(null);
      toast.success('Property deleted successfully!');
      fetchProperties();
    } catch (error) {
      console.error('Failed to delete property:', error);
      toast.error('Failed to delete property. Please try again.');
    }
  };

  const viewPropertyDetail = (propertyId) => {
    navigate(`/properties/${propertyId}`);
  };

  const existingImageCount = modalMode === 'edit' ? (selectedProperty?.images?.length || 0) : 0;
  const keptImagesAfterDeletion = Math.max(existingImageCount - imagesToDelete.length, 0);
  const replacementCount = Object.keys(imagesToReplace).length;
  const remainingUploadSlots = Math.max(
    MAX_PROPERTY_IMAGES - (keptImagesAfterDeletion + selectedImages.length),
    0
  );

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Property Management</h1>
              <p className="text-gray-600 mt-1">Manage your properties</p>
            </div>
            <Button onClick={openCreateModal} className="flex items-center space-x-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Enlist Property</span>
            </Button>
          </div>

          {/* Filters */}
          <PropertyFilters filters={filters} onFilterChange={handleFilterChange} />
          {/* Filter tags and clear button */}
          <div className="flex flex-wrap items-center gap-2 mt-2">
            {filters.searchTerm && (
              <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                Search: {filters.searchTerm}
                <button onClick={() => handleFilterChange('searchTerm', '')} className="ml-1 text-purple-400 hover:text-purple-700">×</button>
              </span>
            )}
            {filters.propertyType !== 'ALL' && (
              <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                Type: {filters.propertyType}
                <button onClick={() => handleFilterChange('propertyType', 'ALL')} className="ml-1 text-purple-400 hover:text-purple-700">×</button>
              </span>
            )}
            {filters.availability !== 'ALL' && (
              <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                {filters.availability === 'NOT_RENTED' ? 'Available Now' : filters.availability === 'RENTED' ? 'Rented' : `Status: ${filters.availability}`}
                <button onClick={() => handleFilterChange('availability', 'ALL')} className="ml-1 text-purple-400 hover:text-purple-700">×</button>
              </span>
            )}
            {filters.minPrice && (
              <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                Min: {formatPrice(parseInt(filters.minPrice))}
                <button onClick={() => handleFilterChange('minPrice', '')} className="ml-1 text-purple-400 hover:text-purple-700">×</button>
              </span>
            )}
            {filters.maxPrice && (
              <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                Max: {formatPrice(parseInt(filters.maxPrice))}
                <button onClick={() => handleFilterChange('maxPrice', '')} className="ml-1 text-purple-400 hover:text-purple-700">×</button>
              </span>
            )}
            {(filters.searchTerm || filters.propertyType !== 'ALL' || filters.availability !== 'ALL' || filters.minPrice || filters.maxPrice) && (
              <button
                onClick={clearFilters}
                className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm hover:bg-gray-200 ml-2"
              >
                Clear all filters
              </button>
            )}
          </div>
        </div>

        {/* Properties Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm">
            <p className="text-gray-500">No properties found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProperties.map((property) => {
              const coverImage = property.imageUrls?.[0] || property.images?.[0]?.url || null;
              const addressComponents = property.address
                ? parseAddress(property.address)
                : {
                  streetNumber: property.streetNumber || '',
                  streetName: property.streetName || '',
                  ward: property.ward || '',
                  district: property.district || '',
                  city: property.city || ''
                };
              const displayAddress = formatAddress(addressComponents) || property.city || '';
              return (
                <div
                  key={property.id}
                  className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-all duration-200 hover:-translate-y-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500"
                  role="button"
                  tabIndex={0}
                  onClick={() => viewPropertyDetail(property.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      viewPropertyDetail(property.id);
                    }
                  }}
                >
                  {/* Floating owner controls */}
                  <div className="absolute top-3 left-3 z-10 flex gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditModal(property);
                      }}
                      className="w-9 h-9 rounded-full bg-white/90 text-gray-700 shadow hover:text-purple-700 hover:bg-white"
                      aria-label="Edit property"
                    >
                      <svg className="w-4 h-4 mx-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 20h9" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        confirmDelete(property);
                      }}
                      className="w-9 h-9 rounded-full bg-white/90 text-red-600 shadow hover:bg-white"
                      aria-label="Delete property"
                    >
                      <svg className="w-4 h-4 mx-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M18 6L6 18" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                  {/* Cover image */}
                  <div className="relative h-48 bg-gray-100 flex items-center justify-center overflow-hidden">
                    {coverImage && (
                      <img
                        src={coverImage}
                        alt={property.title || 'Property cover'}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.classList.add('hidden');
                          const placeholder = e.currentTarget.parentElement?.querySelector('[data-image-placeholder]');
                          if (placeholder) {
                            placeholder.classList.remove('hidden');
                          }
                        }}
                      />
                    )}
                    <div
                      data-image-placeholder
                      className={`flex flex-col items-center justify-center text-gray-400 ${coverImage ? 'hidden' : ''}`}
                    >
                      <svg className="w-12 h-12 mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M3 14l4-4 3 3 4-4 7 7" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M14 7h.01" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span className="text-sm">No images yet</span>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(property.status)}`}>
                        {getStatusLabel(property.status)}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">{property.title}</h3>
                    </div>

                    <p className="text-sm text-gray-600 mb-2 flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {displayAddress}
                    </p>

                    <p className="text-xl font-bold text-purple-600 mb-4">
                      {formatPrice(property.price)}/month
                    </p>

                    {/* Actions row removed; management icons now float over card */}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Create/Edit Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {modalMode === 'create' ? 'Create Property' : 'Edit Property'}
                  </h2>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {modalMode === 'edit' && isPropertyDetailsLoading && (
                    <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
                      Loading the latest property details...
                    </div>
                  )}
                  {/* Type Tabs - only show when creating */}
                  {modalMode === 'create' && (
                    <div className="flex space-x-2 mb-4">
                      {PROPERTY_TYPE_OPTIONS.map(opt => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setFormData({ ...formData, type: opt.value })}
                          className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${formData.type === opt.value
                              ? 'bg-purple-600 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                          <span className="mr-2">{opt.icon}</span>
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}

                  <Input
                    label="Title"
                    required
                    value={formData.title}
                    onChange={(e) => {
                      setFormData({ ...formData, title: e.target.value });
                      if (formErrors.title) setFormErrors({ ...formErrors, title: '' });
                    }}
                    placeholder="e.g. Modern Apartment in District 1"
                    error={formErrors.title}
                  />

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows="4"
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${formErrors.description ? 'border-red-500' : 'border-gray-300'
                        }`}
                      placeholder="Describe the property..."
                      maxLength={2000}
                    />
                    {formErrors.description && (
                      <p className="text-sm text-red-600 mt-1">{formErrors.description}</p>
                    )}
                  </div>

                  {/* Address Section */}
                  {modalMode === 'create' && (
                    <div className="border-t pt-4">
                      <h3 className="text-sm font-semibold text-gray-700 mb-3">Address (Vietnam Format)</h3>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                        <p className="text-xs text-blue-800">
                          <strong>Note:</strong> Address will be automatically validated using Mapbox API.
                          The system will verify that the address exists in Vietnam, extract coordinates,
                          and normalize the format. If the address cannot be found or validated, the request will fail.
                        </p>
                        <p className="text-xs text-blue-700 mt-1">
                          Format: <code className="bg-blue-100 px-1 rounded">Street Number + Street Name, Ward, District, City, Vietnam</code>
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <Input
                          label="Street Number (Optional)"
                          value={formData.streetNumber}
                          onChange={(e) => {
                            setFormData({ ...formData, streetNumber: e.target.value });
                            if (formErrors.streetNumber) setFormErrors({ ...formErrors, streetNumber: '' });
                          }}
                          placeholder="e.g. 1014"
                          error={formErrors.streetNumber}
                        />
                        <Input
                          label="Street Name *"
                          required
                          value={formData.streetName}
                          onChange={(e) => {
                            setFormData({ ...formData, streetName: e.target.value });
                            if (formErrors.streetName) setFormErrors({ ...formErrors, streetName: '' });
                          }}
                          placeholder="e.g. Pham Van Dong"
                          error={formErrors.streetName}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4 mt-4">
                        <Input
                          label="Ward (Phường) *"
                          required
                          value={formData.ward}
                          onChange={(e) => {
                            setFormData({ ...formData, ward: e.target.value });
                            if (formErrors.ward) setFormErrors({ ...formErrors, ward: '' });
                          }}
                          placeholder="e.g. Hiep Binh Chanh"
                          error={formErrors.ward}
                        />
                        <Input
                          label="District (Quận/Huyện) *"
                          required
                          value={formData.district}
                          onChange={(e) => {
                            setFormData({ ...formData, district: e.target.value });
                            if (formErrors.district) setFormErrors({ ...formErrors, district: '' });
                          }}
                          placeholder="e.g. Thu Duc"
                          error={formErrors.district}
                        />
                      </div>

                      <div className="mt-4">
                        <Input
                          label="City (Thành phố) *"
                          required
                          value={formData.city}
                          onChange={(e) => {
                            setFormData({ ...formData, city: e.target.value });
                            if (formErrors.city) setFormErrors({ ...formErrors, city: '' });
                          }}
                          placeholder="e.g. Ho Chi Minh City"
                          error={formErrors.city}
                        />
                      </div>
                    </div>
                  )}

                  <Input
                    label={`Price (VND per month) *`}
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => {
                      setFormData({ ...formData, price: e.target.value });
                      if (formErrors.price) setFormErrors({ ...formErrors, price: '' });
                    }}
                    placeholder={`Minimum: ${MIN_PROPERTY_PRICE.toLocaleString('vi-VN')} VND`}
                    min={MIN_PROPERTY_PRICE}
                    error={formErrors.price}
                  />

                  {/* Amenities Section */}
                  <div className="border-t pt-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Amenities (Maximum {MAX_AMENITIES})
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {PROPERTY_AMENITY_OPTIONS.map((amenity) => {
                        const isSelected = formData.amenities?.includes(amenity.value);
                        const isDisabled = !isSelected && formData.amenities?.length >= MAX_AMENITIES;

                        return (
                          <button
                            key={amenity.value}
                            type="button"
                            onClick={() => handleAmenityToggle(amenity.value)}
                            disabled={isDisabled}
                            className={`
                              flex items-center space-x-2 px-3 py-2 rounded-lg border-2 transition-all
                              ${isSelected
                                ? 'bg-purple-100 border-purple-500 text-purple-700'
                                : isDisabled
                                  ? 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed'
                                  : 'bg-white border-gray-300 text-gray-700 hover:border-purple-300 hover:bg-purple-50'
                              }
                            `}
                          >
                            <span>{amenity.icon}</span>
                            <span className="text-sm">{amenity.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    {formData.amenities && formData.amenities.length > 0 && (
                      <p className="text-xs text-gray-500 mt-2">
                        Selected: {formData.amenities.length}/{MAX_AMENITIES}
                      </p>
                    )}
                    {formErrors.amenities && (
                      <p className="text-sm text-red-600 mt-1">{formErrors.amenities}</p>
                    )}
                  </div>

                  {/* Image Upload Section */}
                  <div className="border-t pt-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Property Images (Maximum {MAX_PROPERTY_IMAGES})
                    </label>

                    {/* File Input */}
                    <div className="mb-4">
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={(e) => handleImageFileSelect(e)}
                        disabled={remainingUploadSlots <= 0}
                        className="block w-full text-sm text-gray-500
                          file:mr-4 file:py-2 file:px-4
                          file:rounded-lg file:border-0
                          file:text-sm file:font-semibold
                          file:bg-purple-100 file:text-purple-700
                          hover:file:bg-purple-200
                          disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Supported: JPG, PNG, GIF, WebP. Max 5MB per image.
                      </p>
                    </div>

                    {/* Selected Images Preview (New images being uploaded) */}
                    {selectedImages.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-xs font-medium text-gray-600 mb-2">
                          New Images ({selectedImages.length}/{MAX_PROPERTY_IMAGES})
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {selectedImages.map((image, index) => (
                            <div key={`new-${index}`} className="relative group">
                              <img
                                src={image.preview}
                                alt={`Preview ${index + 1}`}
                                className="w-full h-32 object-cover rounded-lg border border-gray-300"
                              />
                              <button
                                type="button"
                                onClick={() => removeSelectedImage(index)}
                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Remove image"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Existing Images (For edit mode) */}
                    {modalMode === 'edit' && (
                      <div className="mb-4 pb-4 border-b">
                        <h4 className="text-xs font-medium text-gray-600 mb-2">
                          Existing Images ({existingImageCount})
                        </h4>
                        {isPropertyDetailsLoading ? (
                          <div className="text-sm text-gray-500">Fetching stored images...</div>
                        ) : selectedProperty?.images && selectedProperty.images.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {selectedProperty.images.map((image, index) => {
                              const rawId = image.id ?? `${image.url || 'image'}-${index}`;
                              const key = String(rawId);
                              const isMarkedForDelete = imagesToDelete.includes(key);
                              const replacement = imagesToReplace[key];
                              const hasImageId = Boolean(image.id);
                              return (
                                <div key={`existing-${key}`} className="border border-gray-200 rounded-lg p-2 bg-white shadow-sm">
                                  <div className="relative">
                                    <img
                                      src={image.url}
                                      alt="Existing"
                                      className="w-full h-32 object-cover rounded-md"
                                      onError={(e) => {
                                        e.currentTarget.src = '';
                                        e.currentTarget.alt = 'Image unavailable';
                                        e.currentTarget.className = 'w-full h-32 flex items-center justify-center text-sm text-gray-500 bg-gray-100 rounded-md';
                                      }}
                                    />
                                    {isMarkedForDelete && (
                                      <div className="absolute inset-0 bg-black/50 rounded-md flex flex-col items-center justify-center text-xs text-white gap-2">
                                        <span>Will be deleted</span>
                                        <button
                                          type="button"
                                          onClick={() => handleUnmarkImageDelete(image.id)}
                                          className="px-2 py-1 rounded-full bg-white/20 hover:bg-white/40"
                                        >
                                          Undo
                                        </button>
                                      </div>
                                    )}
                                    {replacement && !isMarkedForDelete && (
                                      <span className="absolute top-2 left-2 text-[10px] uppercase tracking-wide bg-purple-600 text-white px-2 py-0.5 rounded-full">
                                        Replacing
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium">
                                    {!hasImageId ? (
                                      <p className="text-[11px] text-gray-500">Cannot edit this image (missing identifier).</p>
                                    ) : !isMarkedForDelete ? (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => handleMarkImageDelete(image.id)}
                                          className="px-3 py-1 rounded-full bg-red-50 text-red-600 hover:bg-red-100"
                                        >
                                          Mark delete
                                        </button>
                                        <label
                                          htmlFor={`replace-image-${image.id}`}
                                          className="px-3 py-1 rounded-full border text-purple-600 border-purple-200 hover:bg-purple-50 cursor-pointer"
                                        >
                                          Replace
                                          <input
                                            id={`replace-image-${image.id}`}
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(event) => handleReplaceInputChange(image.id, event)}
                                          />
                                        </label>
                                        {replacement && (
                                          <button
                                            type="button"
                                            onClick={() => handleClearImageReplacement(image.id)}
                                            className="px-3 py-1 rounded-full bg-gray-50 text-gray-600 hover:bg-gray-100"
                                          >
                                            Remove new file
                                          </button>
                                        )}
                                      </>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => handleUnmarkImageDelete(image.id)}
                                        className="px-3 py-1 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
                                      >
                                        Keep image
                                      </button>
                                    )}
                                  </div>
                                  {replacement && !isMarkedForDelete && (
                                    <div className="mt-3 flex items-center gap-3 bg-purple-50 rounded-lg p-2 border border-dashed border-purple-200">
                                      <img
                                        src={replacement.preview}
                                        alt="Replacement preview"
                                        className="w-16 h-16 object-cover rounded-md border"
                                      />
                                      <div>
                                        <p className="text-xs text-purple-700 font-semibold">New file ready</p>
                                        <p className="text-[11px] text-gray-600 truncate max-w-[140px]">{replacement.name}</p>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500">This property has no stored images yet.</p>
                        )}
                      </div>
                    )}

                    {/* Image count summary */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-2">
                      <p className="text-xs text-blue-900">
                        <strong>After save:</strong> {keptImagesAfterDeletion} kept · {replacementCount} replaced · {selectedImages.length} new
                      </p>
                      <p className="text-[11px] text-blue-800 mt-1">
                        <strong>Pending actions:</strong> {imagesToDelete.length} delete · {replacementCount} replace · {selectedImages.length} upload
                      </p>
                      {keptImagesAfterDeletion + replacementCount + selectedImages.length === 0 && (
                        <p className="text-[11px] text-yellow-700 mt-1">No images selected. Add at least one image.</p>
                      )}
                      {remainingUploadSlots <= 0 && (
                        <p className="text-[11px] text-blue-700 mt-1">
                          Maximum of {MAX_PROPERTY_IMAGES} images reached. Delete or replace an existing photo to add more.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsModalOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? 'Saving...' : modalMode === 'create' ? 'Create Property' : 'Save Changes'}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Property</h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete "{deleteConfirm.title}"? This action cannot be undone.
              </p>
              <div className="flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setDeleteConfirm(null)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleDelete}
                  className="bg-red-600 hover:bg-red-700"
                >
                  Delete
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default PropertyManagement;