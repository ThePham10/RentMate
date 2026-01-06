import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AppLayout from '../components/common/AppLayout';
import Button from '../components/common/Button';
import propertyService from '../services/propertyService';
import { getStatusColor, getStatusLabel, getAmenityLabel, getAmenityDescription, formatPrice, PROPERTY_TYPE_OPTIONS, PROPERTY_AMENITY_OPTIONS, getUserRoleLabel } from '../utils/constants';
import profileService from '../services/profileService';
import PropertyMap from '../components/property/PropertyMap';

// Page showing a single property's details with images, location, and landlord contact actions
const PropertyDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('description');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [landlordInfo, setLandlordInfo] = useState(null);
  const [managerInfo, setManagerInfo] = useState(null);
  const [currentUserProfile, setCurrentUserProfile] = useState(null);
  const [activeAmenity, setActiveAmenity] = useState(null);
  const fallbackImages = ['🏢', '🛋️', '🍳', '🛏️', '🚿', '🌳'];

  // Fetch landlord and manager profiles separately using existing API

  // Fetch property details by route param ID
  const fetchPropertyDetail = useCallback(async () => {
    try {
      setLoading(true);
      const data = await propertyService.getPropertyById(id);
      setProperty(data);
    } catch (error) {
      console.error('Failed to fetch property:', error);
      toast.error('Failed to load property details.');
    } finally {
      setLoading(false);
    }
  }, [id]);


  // Fetch property data whenever the ID changes
  useEffect(() => {
    fetchPropertyDetail();
  }, [fetchPropertyDetail]);

  // Reset carousel to the first image when property changes
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [property?.id]);

  // Fetch landlord profile when property has landlordID
  useEffect(() => {
    const fetchLandlord = async () => {
      if (property?.landlordID) {
        try {
          const data = await profileService.getPublicProfile(property.landlordID);
          setLandlordInfo(data);
        } catch (error) {
          console.error('Failed to fetch landlord info:', error);
          setLandlordInfo(null);
        }
      } else {
        setLandlordInfo(null);
      }
    };
    fetchLandlord();
  }, [property?.landlordID]);

  // Fetch manager profile when property has managerID
  useEffect(() => {
    const fetchManager = async () => {
      if (property?.managerID) {
        try {
          const data = await profileService.getPublicProfile(property.managerID);
          setManagerInfo(data);
        } catch (error) {
          console.error('Failed to fetch manager info:', error);
          setManagerInfo(null);
        }
      } else {
        setManagerInfo(null);
      }
    };
    fetchManager();
  }, [property?.managerID]);

  // Clear amenity highlight when switching tabs away from Description
  useEffect(() => {
    if (activeTab !== 'description' && activeAmenity) {
      setActiveAmenity(null);
    }
  }, [activeTab, activeAmenity]);

  // Clear amenity highlight if the amenity no longer exists on the property
  useEffect(() => {
    if (activeAmenity && !property?.amenities?.includes(activeAmenity)) {
      setActiveAmenity(null);
    }
  }, [property?.amenities, activeAmenity]);


  // Fetch current user's profile to get their userId for ownership comparison
  useEffect(() => {
    let isMounted = true;
    const fetchCurrentUserProfile = async () => {
      if (!user?.email) {
        setCurrentUserProfile(null);
        return;
      }
      try {
        const profile = await profileService.searchUserByEmail(user.email);
        if (isMounted) {
          setCurrentUserProfile(profile);
        }
      } catch (error) {
        console.error('Failed to fetch current user profile', error);
        if (isMounted) {
          setCurrentUserProfile(null);
        }
      }
    };

    fetchCurrentUserProfile();
    return () => {
      isMounted = false;
    };
  }, [user?.email]);


  // Get user's primary role
  const primaryRole = getUserRoleLabel(user);
  const isManager = primaryRole === 'Property Manager';
  const isTenant = primaryRole === 'Tenant';

  // Check ownership by comparing current user's userId with landlord's userId
  // Both landlord and currentUserProfile must be loaded before comparison
  const isOwner = Boolean(
    landlordInfo?.userId &&
    currentUserProfile?.userId &&
    landlordInfo.userId === currentUserProfile.userId
  );
  // Check if user is the property manager of this property
  const isPropertyManager = Boolean(
    isManager &&
    property?.managerId &&
    currentUserProfile?.userId &&
    property.managerId === currentUserProfile.userId
  );

  // User can manage property if they are owner OR assigned manager
  const canManageProperty = isOwner || isPropertyManager;


  const imageGallery = property?.imageUrls?.length ? property.imageUrls : fallbackImages;
  const hasRealImages = Boolean(property?.imageUrls?.length);
  // Format coordinates for display consistency
  const formatCoordinate = (value) => (typeof value === 'number' ? value.toFixed(5) : 'N/A');

  // Advance carousel to the next image
  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % imageGallery.length);
  };

  // Move carousel to the previous image
  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + imageGallery.length) % imageGallery.length);
  };


  if (loading) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!property) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <p className="text-gray-500">Property not found</p>
            <Button onClick={() => navigate(-1)} className="mt-4">Go Back</Button>
          </div>
        </div>
      </AppLayout>
    );
  }

  const typeOption = PROPERTY_TYPE_OPTIONS.find(opt => opt.value === property.type);

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Images and Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Carousel */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="relative h-96 bg-gray-100 flex items-center justify-center">
                {hasRealImages ? (
                  <img
                    src={imageGallery[currentImageIndex]}
                    alt={`${property.title} ${currentImageIndex + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <span className="text-9xl">{imageGallery[currentImageIndex]}</span>
                )}

                {/* Navigation Arrows */}
                <button
                  onClick={prevImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-white bg-opacity-75 hover:bg-opacity-100 p-2 rounded-full"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-white bg-opacity-75 hover:bg-opacity-100 p-2 rounded-full"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>

              {/* Thumbnail Gallery */}
              <div className="flex space-x-2 p-4 overflow-x-auto">
                {imageGallery.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg flex items-center justify-center ${currentImageIndex === index
                      ? 'ring-2 ring-purple-600 bg-purple-50'
                      : 'bg-gray-100 hover:bg-gray-200'
                      }`}
                  >
                    {hasRealImages ? (
                      <img
                        src={img}
                        alt={`${property.title} thumbnail ${index + 1}`}
                        className="w-full h-full object-cover rounded-md"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <span className="text-3xl">{img}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Property Details */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{property.title}</h1>
                  <div className="flex items-center space-x-4 text-gray-600">
                    <span className="flex items-center">
                      <svg className="w-5 h-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {property.address}
                    </span>
                    <span className="flex items-center">
                      {typeOption?.icon} {typeOption?.label}
                    </span>
                  </div>
                </div>
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(property.status)}`}>
                  {getStatusLabel(property.status)}
                </span>
              </div>

              {/* Tabs */}
              <div className="border-b border-gray-200 mb-4">
                <div className="flex space-x-8">
                  <button
                    onClick={() => setActiveTab('description')}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'description'
                      ? 'border-purple-600 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                  >
                    Description
                  </button>
                  <button
                    onClick={() => setActiveTab('location')}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'location'
                      ? 'border-purple-600 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                  >
                    Location
                  </button>
                </div>
              </div>

              {/* Tab Content */}
              <div className="mt-4">
                {activeTab === 'description' && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">About this property</h3>
                    <p className="text-gray-600 whitespace-pre-wrap">
                      {property.description || 'No description available'}
                    </p>

                    {property.amenities?.length > 0 && (
                      <div className="mt-6">
                        <h4 className="text-base font-semibold text-gray-900 mb-3">Included amenities</h4>
                        <div className="flex flex-wrap gap-3">
                          {property.amenities.map((amenity) => {
                            const description = getAmenityDescription(amenity);
                            const isActive = activeAmenity === amenity;
                            return (
                              <div key={amenity} className="inline-flex">
                                <button
                                  type="button"
                                  onClick={() => setActiveAmenity(isActive ? null : amenity)}
                                  tabIndex={0}
                                  aria-pressed={isActive}
                                  className={`px-3 py-1 text-sm rounded-full border transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-purple-300 ${isActive
                                    ? 'bg-purple-600 text-white border-transparent shadow-sm'
                                    : 'bg-purple-50 text-purple-700 border-purple-100 hover:bg-purple-100'
                                    }`}
                                >
                                  {getAmenityLabel(amenity)}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                        {activeAmenity && (
                          <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-500 text-white shadow-md">
                            {(() => {
                              const currentAmenity = PROPERTY_AMENITY_OPTIONS.find(opt => opt.value === activeAmenity);
                              if (!currentAmenity) return null;
                              return (
                                <div className="flex items-start gap-3">
                                  <span className="text-3xl" aria-hidden="true">{currentAmenity.icon}</span>
                                  <div className="flex-1">
                                    <div className="flex items-center justify-between">
                                      <p className="font-semibold text-base">{currentAmenity.label}</p>
                                      <button
                                        type="button"
                                        onClick={() => setActiveAmenity(null)}
                                        className="text-white/70 hover:text-white text-sm"
                                      >
                                        Close
                                      </button>
                                    </div>
                                    <p className="text-sm mt-1 text-white/90">{currentAmenity.description}</p>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'location' && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Location</h3>
                    <p className="text-gray-600 mb-4">
                      {property.address}, {property.city}
                    </p>
                    <PropertyMap
                      latitude={property.latitude}
                      longitude={property.longitude}
                      address={property.address}
                      city={property.city}
                      showUserLocation={isTenant}
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      Lat: {formatCoordinate(property.latitude)} | Lng: {formatCoordinate(property.longitude)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Price and Actions */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
              <div className="mb-6">
                <p className="text-3xl font-bold text-purple-600 mb-1">
                  {formatPrice(property.price)}
                  <span className="text-lg text-gray-500">/month</span>
                </p>
                <p className="text-sm text-gray-500">{property.city}</p>
              </div>

              <div className="space-y-3">
                {canManageProperty ? (
                  <>
                    <Button
                      onClick={() => navigate(`/landlord/properties/${id}/leases/new`)}
                      className="w-full"
                    >
                      Create Lease
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => navigate(`/landlord/properties/${id}/leases`)}
                      className="w-full"
                    >
                      View Leases
                    </Button>
                  </>
                ) : (
                  <>
                    {managerInfo ? (
                      <Button
                        className="w-full"
                        onClick={() => {
                          if (managerInfo?.email) {
                            navigate('/message', { state: { targetEmail: managerInfo.email } });
                          }
                        }}
                        disabled={!managerInfo?.email}
                      >
                        Contact Property Manager
                      </Button>
                    ) : (
                      <Button
                        className="w-full"
                        onClick={() => {
                          if (landlordInfo?.email) {
                            navigate('/message', { state: { targetEmail: landlordInfo.email } });
                          }
                        }}
                        disabled={!landlordInfo?.email}
                      >
                        Contact Landlord
                      </Button>
                    )}
                    <Button variant="outline" className="w-full">Schedule Viewing</Button>
                  </>
                )}
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <h4 className="font-semibold text-gray-900 mb-3">Property Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Type:</span>
                    <span className="text-gray-900 font-medium">{typeOption?.label}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Status:</span>
                    <span className="text-gray-900 font-medium">{getStatusLabel(property.status)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">City:</span>
                    <span className="text-gray-900 font-medium">{property.city}</span>
                  </div>
                </div>
              </div>
              {/* Property Manager Information (if assigned) */}
              {managerInfo && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h4 className="font-semibold text-gray-900 mb-4">Property Manager</h4>
                  <div className="flex items-center gap-4">
                    <img
                      src={managerInfo.avatarUrl || '/default-avatar.png'}
                      alt={managerInfo.fullName}
                      className="w-14 h-14 rounded-full object-cover border-2 border-blue-100"
                      onError={(e) => {
                        e.currentTarget.src = '/default-avatar.png';
                      }}
                    />
                    <div>
                      <div className="font-bold text-gray-900">{managerInfo.fullName}</div>
                      <div className="text-sm text-blue-600 font-medium">{managerInfo.email}</div>
                      {managerInfo.phoneNumber && (
                        <div className="text-xs text-gray-500 mt-1">📞 {managerInfo.phoneNumber}</div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Landlord Information */}
              {landlordInfo && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h4 className="font-semibold text-gray-900 mb-4">Landlord Information</h4>
                  <div className="flex items-center gap-4">
                    <img
                      src={landlordInfo.avatarUrl || '/default-avatar.png'}
                      alt={landlordInfo.fullName}
                      className="w-14 h-14 rounded-full object-cover border-2 border-gray-100"
                      onError={(e) => {
                        e.currentTarget.src = '/default-avatar.png';
                      }}
                    />
                    <div>
                      <div className="font-bold text-gray-900">{landlordInfo.fullName}</div>
                      <div className="text-sm text-green-600 font-medium">{landlordInfo.email}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
export default PropertyDetailPage;