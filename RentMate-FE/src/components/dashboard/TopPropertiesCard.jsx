import React from 'react';
import { HomeIcon } from './DashboardIcons';

/**
 * Top Properties Card (placeholder with mock data)
 * @param {string} variant - 'dark' or 'light' theme
 */
const TopPropertiesCard = ({ properties, variant = 'dark' }) => {
  const isDark = variant === 'dark';
  // TODO: Replace with actual property income data from API
  // const propertyIncome = await propertyService.getPropertyIncomeStats();
  const mockTopProperties = properties.slice(0, 3).map((prop, index) => ({
    id: prop.id,
    name: prop.name || prop.title || `Property ${index + 1}`,
    income: [2500, 1800, 1500][index] || 0, // Mock income
    occupancy: prop.status === 'RENTED' ? 100 : 0,
  }));

  if (mockTopProperties.length === 0) {
    return (
      <div className={`text-center py-8 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
        <HomeIcon className="w-10 h-10 mx-auto mb-2" />
        <p className="text-sm">Add properties to see performance</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {mockTopProperties.map((prop, index) => (
        <div key={prop.id} className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold
            ${index === 0 ? 'bg-amber-500/20 text-amber-400' : 
              index === 1 ? 'bg-gray-500/20 text-gray-400' : 
              'bg-orange-500/20 text-orange-400'}`}>
            {index + 1}
          </div>
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-medium truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>{prop.name}</p>
            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>${prop.income}/mo</p>
          </div>
          <div className="text-right">
            <span className={`text-xs px-2 py-1 rounded-full ${
              prop.occupancy === 100 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
            }`}>
              {prop.occupancy}% occupied
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TopPropertiesCard;
