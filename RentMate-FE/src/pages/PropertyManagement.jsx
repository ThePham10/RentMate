
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../components/common/AppLayout';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import propertyService from '../services/propertyService';
import { PROPERTY_TYPE_OPTIONS, PROPERTY_STATUS_OPTIONS, getStatusColor, getStatusLabel } from '../utils/constants';
import PropertyFilters from '../components/common/PropertyFilters';

const PropertyManagement = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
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
    address: '',
    city: '',
    price: '',
    status: 'NOT_RENTED'
  });

  // Check if user is landlord
  useEffect(() => {
    if (user && !user.roles?.includes('ROLE_LANDLORD')) {
      navigate('/landlord/dashboard');
    }
  }, [user, navigate]);

  // Fetch properties on mount
  useEffect(() => {
    fetchProperties();
  }, []);

  // Apply filters
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const data = await propertyService.getAllProperties();
      setProperties(data);
    } catch (error) {
      console.error('Failed to fetch properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = useCallback(() => {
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
  }, [filters, properties]);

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

  const openCreateModal = () => {
    setModalMode('create');
    setSelectedProperty(null);
    setFormData({
      title: '',
      description: '',
      type: 'HOUSE',
      address: '',
      city: '',
      price: '',
      status: 'NOT_RENTED'
    });
    setIsModalOpen(true);
  };

  const openEditModal = (property) => {
    setModalMode('edit');
    setSelectedProperty(property);
    setFormData({
      title: property.title,
      description: property.description || '',
      type: property.type,
      address: property.address,
      city: property.city,
      price: property.price.toString(),
      status: property.status
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        type: formData.type,
        address: formData.address,
        city: formData.city,
        price: parseInt(formData.price)
      };

      if (modalMode === 'create') {
        await propertyService.createProperty(payload);
      } else {
        const updatePayload = {
          title: formData.title,
          description: formData.description,
          address: formData.address,
          city: formData.city,
          price: parseInt(formData.price),
        };
        await propertyService.updateProperty(selectedProperty.id, updatePayload);
      }

      setIsModalOpen(false);
      fetchProperties();
    } catch (error) {
      console.error('Failed to save property:', error);
      alert('Failed to save property. Please try again.');
    }
  };

  const confirmDelete = (property) => {
    setDeleteConfirm(property);
  };

  const handleDelete = async () => {
    try {
      await propertyService.deleteProperty(deleteConfirm.id);
      setDeleteConfirm(null);
      fetchProperties();
    } catch (error) {
      console.error('Failed to delete property:', error);
      alert('Failed to delete property. Please try again.');
    }
  };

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
                Min: ${parseInt(filters.minPrice).toLocaleString('vi-VN')}
                <button onClick={() => handleFilterChange('minPrice', '')} className="ml-1 text-purple-400 hover:text-purple-700">×</button>
              </span>
            )}
            {filters.maxPrice && (
              <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                Max: ${parseInt(filters.maxPrice).toLocaleString('vi-VN')}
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
            {filteredProperties.map((property) => (
              <div 
                key={property.id} 
                className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-all duration-200 hover:-translate-y-1 cursor-pointer"
                onClick={() => viewPropertyDetail(property.id)}
              >
                {/* Image Placeholder */}
                <div className="h-48 bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center">
                  <span className="text-6xl">
                    {property.type === 'HOUSE' ? '🏠' : '🏢'}
                  </span>
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">{property.title}</h3>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(property.status)}`}>
                      {getStatusLabel(property.status)}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-2 flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {property.city}
                  </p>

                  <p className="text-xl font-bold text-purple-600 mb-4">
                    ${property.price?.toLocaleString()}/month
                  </p>

                  {/* Actions */}
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                      e.stopPropagation();
                      openEditModal(property);
                    }}
                    className="flex-1" 
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                      e.stopPropagation();
                      confirmDelete(property)}}
                      className="flex-1 text-red-600 border-red-300 hover:bg-red-50 hover:border-red-500 hover:text-red-700"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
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
                  {/* Type Tabs - only show when creating */}
                  {modalMode === 'create' && (
                    <div className="flex space-x-2 mb-4">
                      {PROPERTY_TYPE_OPTIONS.map(opt => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setFormData({ ...formData, type: opt.value })}
                          className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
                            formData.type === opt.value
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
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Phu My Hung "
                  />

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows="4"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Describe the property..."
                    />
                  </div>

                  <Input
                    label="Address"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="e.g. 123 Main Street"
                  />

                  <Input
                    label="City"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="e.g. Melbourne"
                  />

                  <Input
                    label="Price (per month)"
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="e.g. 2000"
                    min="0"
                  />

                  <div className="flex justify-end space-x-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsModalOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit">
                      {modalMode === 'create' ? 'Create Property' : 'Save Changes'}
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