import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import AppLayout from '../components/common/AppLayout';

const MyLease = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Mock data - API call later nhé ^^
  const currentLease = {
    id: 1,
    address: '221B Baker Street, London NW1 6XE',
    rent: '$1,850',
    dueDate: '5th',
    leaseType: 'Rent amount & due day',
    startDate: 'Jan 1, 2025',
    endDate: 'Dec 31, 2025',
    dueIn: '3 days',
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=500&auto=format'
  };

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Page Title */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">My lease</h1>
        </div>

        {/* Current Lease Section */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Current lease</h2>
          
          <div className="border rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex gap-6">
              {/* Property Image */}
              <div className="flex-shrink-0">
                <img 
                  src={currentLease.image}
                  alt="Property"
                  className="w-48 h-36 object-cover rounded-lg"
                />
              </div>

              {/* Property Details */}
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {currentLease.address}
                </h3>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="font-medium">{currentLease.leaseType}</span>
                  </div>
                  <div className="flex items-center text-sm">
                    <span className="font-semibold text-gray-900 text-base">
                      {currentLease.rent}
                    </span>
                    <span className="text-gray-600 mx-2">•</span>
                    <span className="text-gray-600">Due on {currentLease.dueDate}</span>
                  </div>
                </div>

                <div className="flex items-center text-sm text-gray-600 mb-4">
                  <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>Lease dates</span>
                </div>

                <div className="text-sm text-gray-600 mb-4">
                  {currentLease.startDate} – {currentLease.endDate}
                </div>

                <div className="flex items-center">
                  <div className="flex items-center text-sm">
                    <svg className="w-4 h-4 text-purple-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-purple-600 font-medium">Due in {currentLease.dueIn}</span>
                  </div>
                </div>
              </div>

              {/* Pay Now Button */}
              <div className="flex-shrink-0 flex items-start">
                <Button className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-2 rounded-lg font-medium">
                  💳 Pay now
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default MyLease;
