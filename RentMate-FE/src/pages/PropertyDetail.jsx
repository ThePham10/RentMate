import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import AppLayout from '../components/common/AppLayout';

const PropertyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('description');
  const [selectedImage, setSelectedImage] = useState(0);

  
  const property = {
    id: 1,
    name: 'Modern Downtown Apartment',
    address: '204 Oak Street, San Francisco, CA 94102',
    price: 2500,
    priceUnit: 'per month',
    beds: 2,
    baths: 2,
    sqft: 850,
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&auto=format',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format',
      'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=800&auto=format',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&auto=format',
      'https://images.unsplash.com/photo-1556020685-ae41abfc9365?w=800&auto=format',
    ],
    description: 'Beautiful modern apartment in the heart of downtown San Francisco. This stunning 2-bedroom, 2-bathroom unit features floor-to-ceiling windows with breathtaking city views, hardwood floors throughout, and a fully equipped gourmet kitchen with stainless steel appliances. The open-concept living and dining area is perfect for entertaining.',
    leaseLength: '12 months',
    securityDeposit: '$5,000',
    moveIn: 'Flexible',
    parking: '1 spot included',
    amenities: [
      'In-unit Washer/Dryer',
      'Dishwasher',
      'Walk-in Closet',
      'Parking Space',
      'Doorman',
      'Central Air Conditioning',
      'Hardwood Floors',
      'Gym Access',
      'Pet Friendly',
      'Balcony'
    ],
    landlord: {
      name: 'John Doe',
      role: 'Verified Landlord',
      responseRate: '98%',
      avgResponseTime: '2 Hours',
      avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=7c3aed&color=fff'
    },
    location: {
      address: '204 Oak Street, San Francisco, CA 94102',
      transit: '0.2 mi',
      groceries: '0.3 mi',
      park: '0.5 mi'
    }
  };

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-7xl">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Property Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              {/* Main Image */}
              <div className="relative">
                <img
                  src={property.images[selectedImage]}
                  alt={property.name}
                  className="w-full h-96 object-cover"
                />
              </div>

              {/* Thumbnail Images */}
              <div className="p-4">
                <div className="grid grid-cols-6 gap-2">
                  {property.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`relative overflow-hidden rounded-lg ${
                        selectedImage === index ? 'ring-2 ring-purple-600' : ''
                      }`}
                    >
                      <img
                        src={image}
                        alt={`View ${index + 1}`}
                        className="w-full h-16 object-cover hover:opacity-80 transition"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Property Info */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {property.name}
              </h1>
              
              <div className="flex items-center text-gray-600 mb-4">
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {property.address}
              </div>

              <div className="flex items-center gap-6 mb-6">
                <div className="flex items-center text-gray-700">
                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  <span className="font-medium">{property.beds} Bedrooms</span>
                </div>
                <div className="flex items-center text-gray-700">
                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                  </svg>
                  <span className="font-medium">{property.baths} Bathrooms</span>
                </div>
                <div className="flex items-center text-gray-700">
                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                  </svg>
                  <span className="font-medium">{property.sqft} sqft</span>
                </div>
              </div>

              {/* Tabs */}
              <div className="border-b mb-6">
                <div className="flex gap-6">
                  <button
                    onClick={() => setActiveTab('description')}
                    className={`pb-3 px-1 font-medium border-b-2 transition ${
                      activeTab === 'description'
                        ? 'border-purple-600 text-purple-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Description
                  </button>
                  <button
                    onClick={() => setActiveTab('amenities')}
                    className={`pb-3 px-1 font-medium border-b-2 transition ${
                      activeTab === 'amenities'
                        ? 'border-purple-600 text-purple-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Amenities
                  </button>
                  <button
                    onClick={() => setActiveTab('location')}
                    className={`pb-3 px-1 font-medium border-b-2 transition ${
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
              {activeTab === 'description' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">About This Property</h3>
                  <p className="text-gray-700 mb-6 leading-relaxed">
                    {property.description}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Lease Length:</span>
                      <p className="font-medium text-gray-900">{property.leaseLength}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Security Deposit:</span>
                      <p className="font-medium text-gray-900">{property.securityDeposit}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Move In:</span>
                      <p className="font-medium text-gray-900">{property.moveIn}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Parking:</span>
                      <p className="font-medium text-gray-900">{property.parking}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'amenities' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Amenities</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {property.amenities.map((amenity, index) => (
                      <div key={index} className="flex items-center text-gray-700">
                        <svg className="w-5 h-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {amenity}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'location' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Property Location</h3>
                  
                  {/* Map Placeholder */}
                  <div className="bg-gray-200 rounded-lg h-64 mb-4 flex items-center justify-center">
                    <span className="text-gray-500">Map will be displayed here</span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center text-gray-700">
                      <svg className="w-5 h-5 mr-3 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      </svg>
                      <span className="font-medium">{property.location.address}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <svg className="w-5 h-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                      </svg>
                      <span>Transit: {property.location.transit}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <svg className="w-5 h-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <span>Groceries: {property.location.groceries}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <svg className="w-5 h-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                      </svg>
                      <span>Park: {property.location.park}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
              {/* Price */}
              <div className="mb-6">
                <div className="text-3xl font-bold text-gray-900">
                  ${property.price.toLocaleString()}
                  <span className="text-base font-normal text-gray-600 ml-2">
                    {property.priceUnit}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 mb-6">
                <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-medium">
                  Apply Now
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full py-3 rounded-lg font-medium flex items-center justify-center"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  Contact Landlord
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full py-3 rounded-lg font-medium flex items-center justify-center"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Schedule Tour
                </Button>
              </div>

              {/* Landlord Info */}
              <div className="border-t pt-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Landlord Information</h3>
                <div className="flex items-center mb-4">
                  <img
                    src={property.landlord.avatar}
                    alt={property.landlord.name}
                    className="w-12 h-12 rounded-full mr-3"
                  />
                  <div>
                    <p className="font-medium text-gray-900">{property.landlord.name}</p>
                    <p className="text-sm text-gray-600">{property.landlord.role}</p>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Response Rate</span>
                    <span className="font-medium text-gray-900">{property.landlord.responseRate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Avg Response Time</span>
                    <span className="font-medium text-gray-900">{property.landlord.avgResponseTime}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default PropertyDetail;
