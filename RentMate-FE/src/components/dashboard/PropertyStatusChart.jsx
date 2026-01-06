import React from 'react';
import { BuildingIcon } from './DashboardIcons';

/**
 * Simple Donut Chart for property status distribution
 * @param {string} variant - 'dark' or 'light' theme
 */
const PropertyStatusChart = ({ rented, available, total, variant = 'dark' }) => {
  const rentedPercent = total > 0 ? (rented / total) * 100 : 0;
  const availablePercent = total > 0 ? (available / total) * 100 : 0;
  const isDark = variant === 'dark';
  
  // SVG donut chart calculations
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const rentedOffset = circumference - (rentedPercent / 100) * circumference;
  const availableOffset = circumference - (availablePercent / 100) * circumference;

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-gray-400">
        <BuildingIcon className="w-12 h-12 mb-2" />
        <p className="text-sm">No properties yet</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-8">
      <div className="relative">
        <svg width="160" height="160" className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke={isDark ? '#374151' : '#e5e7eb'}
            strokeWidth="20"
          />
          {/* Available segment */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="20"
            strokeDasharray={circumference}
            strokeDashoffset={availableOffset}
            className="transition-all duration-700 ease-out"
          />
          {/* Rented segment */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#10b981"
            strokeWidth="20"
            strokeDasharray={circumference}
            strokeDashoffset={rentedOffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
            style={{ transform: `rotate(${availablePercent * 3.6}deg)`, transformOrigin: '80px 80px' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{total}</span>
          <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Properties</span>
        </div>
      </div>
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
          <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Rented ({rented})</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-amber-500"></div>
          <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Available ({available})</span>
        </div>
      </div>
    </div>
  );
};

export default PropertyStatusChart;
