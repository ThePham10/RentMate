import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import AppLayout from '../../components/common/AppLayout';
import Button from '../../components/common/Button';
import propertyService from '../../services/propertyService';
import profileService from '../../services/profileService';
import { formatPrice, getStatusColor, getStatusLabel } from '../../utils/constants';

const ManagerProperties = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const toast = useToast();

    const [activeTab, setActiveTab] = useState('all'); // 'all' or 'rented'
    const [allProperties, setAllProperties] = useState([]);
    const [rentedProperties, setRentedProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [landlordProfiles, setLandlordProfiles] = useState({});

    // Restrict access to property managers only
    useEffect(() => {
        if (!user) return;
        const isManager = user.roles?.includes('ROLE_PROPERTY_MANAGER');
        if (!isManager) {
            toast.error('Access denied. Property Managers only.');
            navigate('/');
        }
    }, [user, navigate, toast]);

    // Fetch properties
    useEffect(() => {
        if (!user) return;
        fetchProperties();
    }, [user]);

    const fetchProperties = async () => {
        try {
            setLoading(true);

            // Fetch all manager properties
            const allPropsData = await propertyService.getMyManagerProperties();
            const allProps = Array.isArray(allPropsData) ? allPropsData : [];
            setAllProperties(allProps);

            // Fetch rented properties
            const rentedPropsData = await propertyService.getMyManagerRentedProperties();
            setRentedProperties(Array.isArray(rentedPropsData) ? rentedPropsData : []);

            // Fetch landlord profiles for all properties
            const landlordIds = [...new Set(allProps.map(p => p.landlordID).filter(Boolean))];
            const profiles = {};

            await Promise.all(
                landlordIds.map(async (landlordId) => {
                    try {
                        const profile = await profileService.getPublicProfile(landlordId);
                        profiles[landlordId] = profile;
                    } catch (error) {
                        console.error(`Failed to fetch landlord profile ${landlordId}:`, error);
                    }
                })
            );

            setLandlordProfiles(profiles);

        } catch (error) {
            console.error('Failed to fetch properties:', error);
            toast.error('Failed to load properties');
            setAllProperties([]);
            setRentedProperties([]);
        } finally {
            setLoading(false);
        }
    };

    // Get current properties based on active tab
    const currentProperties = activeTab === 'all' ? allProperties : rentedProperties;

    // Filter properties by search term
    const filteredProperties = currentProperties.filter(property =>
        property.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.city?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const viewPropertyDetail = (propertyId) => {
        navigate(`/properties/${propertyId}`);
    };

    return (
        <AppLayout>
            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex justify-between items-center mb-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Managed Properties</h1>
                            <p className="text-gray-600 mt-1">Properties you are managing</p>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex space-x-4 border-b border-gray-200 mb-6">
                        <button
                            onClick={() => setActiveTab('all')}
                            className={`pb-3 px-4 font-medium transition-colors ${activeTab === 'all'
                                    ? 'text-purple-600 border-b-2 border-purple-600'
                                    : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            All Properties ({allProperties.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('rented')}
                            className={`pb-3 px-4 font-medium transition-colors ${activeTab === 'rented'
                                    ? 'text-purple-600 border-b-2 border-purple-600'
                                    : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Rented Properties ({rentedProperties.length})
                        </button>
                    </div>

                    {/* Search */}
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search properties..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                        <svg
                            className="absolute left-3 top-3 w-5 h-5 text-gray-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                            />
                        </svg>
                    </div>
                </div>

                {/* Properties Grid */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
                    </div>
                ) : filteredProperties.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-lg shadow-sm">
                        <svg
                            className="w-16 h-16 text-gray-400 mx-auto mb-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                            />
                        </svg>
                        <p className="text-gray-500 text-lg">
                            {searchTerm ? 'No properties match your search' : 'No properties assigned to you yet'}
                        </p>
                        <p className="text-gray-400 text-sm mt-2">
                            Contact property owners to get assigned as a manager
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredProperties.map((property) => {
                            const coverImage = property.imageUrls?.[0] || property.images?.[0]?.url || null;
                            const landlord = landlordProfiles[property.landlordID];

                            return (
                                <div
                                    key={property.id}
                                    onClick={() => viewPropertyDetail(property.id)}
                                    className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-all duration-200 hover:-translate-y-1 cursor-pointer"
                                >
                                    {/* Cover Image */}
                                    <div className="relative h-48 bg-gray-100 flex items-center justify-center overflow-hidden">
                                        {coverImage ? (
                                            <img
                                                src={coverImage}
                                                alt={property.title || 'Property'}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    e.currentTarget.style.display = 'none';
                                                }}
                                            />
                                        ) : (
                                            <div className="flex flex-col items-center justify-center text-gray-400">
                                                <svg className="w-12 h-12 mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                                    <path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" strokeLinecap="round" strokeLinejoin="round" />
                                                    <path d="M3 14l4-4 3 3 4-4 7 7" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                                <span className="text-sm">No image</span>
                                            </div>
                                        )}

                                        {/* Status Badge */}
                                        <div className="absolute top-3 right-3">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(property.status)}`}>
                                                {getStatusLabel(property.status)}
                                            </span>
                                        </div>

                                        {/* Manager Badge */}
                                        <div className="absolute top-3 left-3">
                                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                👔 Managing
                                            </span>
                                        </div>
                                    </div>

                                    {/* Property Info */}
                                    <div className="p-4">
                                        <h3 className="font-semibold text-lg text-gray-900 mb-2 line-clamp-1">
                                            {property.title}
                                        </h3>

                                        <div className="flex items-center text-gray-600 text-sm mb-3">
                                            <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                            <span className="line-clamp-1">{property.city || property.address || 'Location not specified'}</span>
                                        </div>

                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-2xl font-bold text-purple-600">
                                                {formatPrice(property.price)}
                                            </span>
                                            <span className="text-sm text-gray-500">/month</span>
                                        </div>

                                        {/* Landlord Info */}
                                        {landlord && (
                                            <div className="pt-3 border-t border-gray-100">
                                                <div className="flex items-center text-sm text-gray-600">
                                                    <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                    </svg>
                                                    <span className="line-clamp-1">Owner: {landlord.fullName || landlord.email}</span>
                                                </div>
                                            </div>
                                        )}

                                        {/* Property Type */}
                                        {property.type && (
                                            <div className="mt-2">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                                    {property.type === 'HOUSE' ? '🏠 House' : '🏢 Apartment'}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </AppLayout>
    );
};

export default ManagerProperties;
