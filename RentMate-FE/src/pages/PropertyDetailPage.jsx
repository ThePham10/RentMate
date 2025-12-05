import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../components/common/AppLayout';
import Button from '../components/common/Button';
import propertyService from '../services/propertyService';
import { getStatusColor, getStatusLabel, PROPERTY_TYPE_OPTIONS } from '../utils/constants';
import profileService from '../services/profileService';

const PropertyDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('description');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);


  const [landlord, setLandlord] = useState(null);
  const landlordId = property?.landlordID;

  // Mock images 
  const mockImages = ['🏢', '🛋️', '🍳', '🛏️', '🚿', '🌳'];

  const fetchPropertyDetail = useCallback(async () => {
    try {
      setLoading(true);
      const data = await propertyService.getPropertyById(id);
      setProperty(data);
    } catch (error) {
      console.error('Failed to fetch property:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPropertyDetail();
  }, [fetchPropertyDetail]);

  useEffect(() => {
    if (!landlordId) {
      return;
    }

    const fetchLandlordInfo = async () => {
      try {
        const data = await profileService.getPublicProfile(landlordId);
        setLandlord(data);
      } catch (error) {
        console.error('Failed to fetch landlord info', error);
        setLandlord(null);
      }
    };

    fetchLandlordInfo();
  }, [landlordId]);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % mockImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + mockImages.length) % mockImages.length);
  };

  const isOwner = user?.roles?.includes('ROLE_LANDLORD');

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
              <div className="relative h-96 bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center">
                <span className="text-9xl">{mockImages[currentImageIndex]}</span>
                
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
                {mockImages.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg flex items-center justify-center text-3xl ${
                      currentImageIndex === index
                        ? 'ring-2 ring-purple-600 bg-purple-50'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    {img}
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
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'description'
                        ? 'border-purple-600 text-purple-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Description
                  </button>
                  <button
                    onClick={() => setActiveTab('location')}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'location'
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
                  </div>
                )}

                {activeTab === 'location' && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Location</h3>
                    <p className="text-gray-600 mb-4">
                      {property.address}, {property.city}
                    </p>
                    <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                      <p className="text-gray-500">Map integration coming soon</p>
                    </div>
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
                  ${property.price?.toLocaleString()}
                  <span className="text-lg text-gray-500">/month</span>
                </p>
                <p className="text-sm text-gray-500">{property.city}</p>
              </div>

              <div className="space-y-3">
                {isOwner ? (
                  <>
                    <Button 
                      onClick={() => navigate(`/property-management`)}
                      className="w-full"
                    >
                      Edit Listing
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => navigate(`/property-management`)}
                      className="w-full"
                    >
                      View Performance
                    </Button>
                  </>
                ) : (
                  <>
                    <Button className="w-full">Contact Landlord</Button>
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
              {landlord && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h4 className="font-semibold text-gray-900 mb-4">Landlord Information</h4>
                  
                  {/* Avatar and Name */}
                  <div className="flex items-center gap-4">
                    <img
                      src={landlord.avatarUrl}
                      alt={landlord.fullName}
                      className="w-14 h-14 rounded-full object-cover border-2 border-gray-100"
                    />
                    <div>
                      <div className="font-bold text-gray-900">{landlord.fullName}</div>
                      <div className="text-sm text-green-600 font-medium">{landlord.email}</div>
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