import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/common/AppLayout';
import Button from '../../components/common/Button';

// Dummy data for demonstration
const summaryData = [
  { label: 'Active Listings', value: 5, sub: '+1 this week', color: 'purple-600', bg: 'purple-100' },
  { label: 'Pending Approvals', value: 2, sub: '85% rate', color: 'yellow-600', bg: 'yellow-100' },
  { label: 'New Inquiries', value: 8, sub: '+3 today', color: 'pink-600', bg: 'pink-100' },
];

const revenueData = [0, 0, 0, 4, 5, 6, 7, 6, 5, 0, 0, 0];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const topProperties = [
  {
    id: 1,
    title: 'Luxury 3-Bedroom Duplex',
    location: 'Lekki Phase 1, Lagos',
    views: 256,
    inquiries: 19,
    status: '↑ Revenue',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80',
    actions: ['Contact Tenant', 'View Performance'],
  },
  {
    id: 2,
    title: 'Cozy Studio Apartment',
    location: 'Yaba, Lagos',
    views: 110,
    inquiries: 7,
    status: 'Vacant',
    image: 'https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=400&q=80',
    actions: ['Edit Listing', 'View Performance'],
  },
  {
    id: 3,
    title: 'Modern Shared Apartment',
    location: 'Gwarinpa, Abuja',
    views: 210,
    inquiries: 18,
    status: 'Rented',
    image: 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=400&q=80',
    actions: ['Contact Tenant', 'View Performance'],
  },
];

const LandlordDashboard = () => {
  // Replace with real data fetching logic
  const [loading, setLoading] = useState(false);

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Landlord Dashboard</h1>
            <p className="text-gray-600 mt-1">Overview of your property performance</p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {summaryData.map((item, idx) => (
            <div key={idx} className="bg-white rounded-lg shadow-sm p-6 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-gray-500">{item.label}</div>
                  <div className="text-2xl font-bold text-gray-900">{item.value} <span className="text-base font-medium text-purple-600">{item.label === 'Active Listings' ? 'Listings' : item.label === 'Pending Approvals' ? 'Pending' : 'Inquiries'}</span></div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full bg-${item.bg} text-${item.color} font-semibold`}>{item.sub}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Revenue Performance Overview */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Revenue Performance Overview</h2>
            <span className="text-sm text-gray-500">2024</span>
          </div>
          {/* Bar Chart */}
          <div className="flex items-end h-40 space-x-2">
            {revenueData.map((val, idx) => (
              <div key={idx} className="flex flex-col items-center w-8">
                <div
                  className={`w-6 rounded-t-lg ${val > 0 ? 'bg-purple-500' : 'bg-gray-200'}`}
                  style={{ height: `${val * 20}px` }}
                ></div>
                <span className="text-xs text-gray-500 mt-1">{months[idx]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Performing Properties */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Properties</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {topProperties.map((prop) => (
              <div key={prop.id} className="bg-white rounded-lg shadow-sm overflow-hidden flex flex-col">
                <img src={prop.image} alt={prop.title} className="h-40 w-full object-cover" />
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">{prop.title}</h3>
                    <p className="text-sm text-gray-600 mb-2">{prop.location}</p>
                    <div className="flex gap-4 mb-2">
                      <span className="text-xs text-purple-600 font-semibold">{prop.views} Views</span>
                      <span className="text-xs text-pink-600 font-semibold">{prop.inquiries} Inquiries</span>
                      <span className="text-xs text-green-600 font-semibold">{prop.status}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    {prop.actions.map((action, idx) => (
                      <Button key={idx} variant={action === 'View Performance' ? undefined : 'outline'} size="sm">
                        {action}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default LandlordDashboard;
