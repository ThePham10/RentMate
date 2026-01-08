import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import httpClient from '../../services/httpClient';

/**
 * Modal for assigning a property manager to a property
 * Only landlords can assign managers
 */
export default function AssignManagerModal({ isOpen, property, onClose, onAssign }) {
    const [managers, setManagers] = useState([]);
    const [selectedManagerId, setSelectedManagerId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const toast = useToast();

    // Fetch property managers when modal opens
    useEffect(() => {
        if (isOpen) {
            fetchPropertyManagers();
            // Pre-select current manager if exists
            if (property?.managerID) {
                setSelectedManagerId(property.managerID);
            }
        }
    }, [isOpen, property]);

    const fetchPropertyManagers = async () => {
        setLoading(true);
        try {
            // Fetch users with ROLE_PROPERTY_MANAGER
            const response = await httpClient.get('/api/profile/search/ROLE_PROPERTY_MANAGER');
            const propertyManagers = response.data || response;

            setManagers(Array.isArray(propertyManagers) ? propertyManagers : []);

            if (!Array.isArray(propertyManagers) || propertyManagers.length === 0) {
                toast.info('No property managers found');
            }
        } catch (error) {
            console.error('Failed to fetch property managers:', error);
            toast.error('Failed to load property managers');
            setManagers([]);
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async () => {
        if (!selectedManagerId) {
            toast.warning('Please select a property manager');
            return;
        }

        setSubmitting(true);
        try {
            await onAssign(selectedManagerId);
            onClose();
        } catch (error) {
            console.error('Failed to assign manager:', error);
            // Error toast handled by parent
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[80vh] overflow-y-auto">
                <div className="p-6">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold text-gray-900">Assign Property Manager</h2>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600"
                            disabled={submitting}
                        >
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Property Info */}
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600">Property:</p>
                        <p className="font-semibold text-gray-900">{property?.title}</p>
                    </div>

                    {/* Manager Selection */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select Property Manager
                        </label>

                        {loading ? (
                            <div className="text-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
                                <p className="text-gray-500 mt-2">Loading managers...</p>
                            </div>
                        ) : managers.length === 0 ? (
                            <div className="text-center py-8 bg-gray-50 rounded-lg">
                                <svg className="w-12 h-12 text-gray-400 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                                <p className="text-gray-500">No property managers available</p>
                            </div>
                        ) : (
                            <div className="space-y-2 max-h-60 overflow-y-auto border border-gray-200 rounded-lg p-2">
                                {managers.map((manager) => (
                                    <label
                                        key={manager.userId}
                                        className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors ${selectedManagerId === manager.userId
                                            ? 'bg-purple-50 border-2 border-purple-500'
                                            : 'bg-white border border-gray-200 hover:bg-gray-50'
                                            }`}
                                    >
                                        <input
                                            type="radio"
                                            name="manager"
                                            value={manager.userId}
                                            checked={selectedManagerId === manager.userId}
                                            onChange={() => setSelectedManagerId(manager.userId)}
                                            className="w-4 h-4 text-purple-600 focus:ring-purple-500"
                                        />
                                        <div className="ml-3 flex-1">
                                            <p className="font-medium text-gray-900">
                                                {manager.fullName || `${manager.firstName || ''} ${manager.lastName || ''}`.trim()}
                                            </p>
                                            <p className="text-sm text-gray-500">{manager.email}</p>
                                            {property?.managerID === manager.userId && (
                                                <span className="inline-block mt-1 px-2 py-0.5 text-xs bg-green-100 text-green-800 rounded">
                                                    Currently Assigned
                                                </span>
                                            )}
                                        </div>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                            disabled={submitting}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleAssign}
                            disabled={!selectedManagerId || submitting || managers.length === 0}
                            className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                        >
                            {submitting ? (
                                <span className="flex items-center justify-center">
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Assigning...
                                </span>
                            ) : (
                                'Assign Manager'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
