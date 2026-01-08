import React from 'react';

/**
 * Occupancy Rate Gauge - circular progress indicator
 * @param {string} variant - 'dark' or 'light' theme
 */
const OccupancyGauge = ({ rented, total, variant = 'dark' }) => {
  const occupancyRate = total > 0 ? Math.round((rented / total) * 100) : 0;
  const strokeDashoffset = 283 - (283 * occupancyRate) / 100;
  const isDark = variant === 'dark';

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg width="120" height="120" className="transform -rotate-90">
          <circle
            cx="60"
            cy="60"
            r="45"
            fill="none"
            stroke={isDark ? '#374151' : '#e5e7eb'}
            strokeWidth="12"
          />
          <circle
            cx="60"
            cy="60"
            r="45"
            fill="none"
            stroke={occupancyRate >= 75 ? '#10b981' : occupancyRate >= 50 ? '#f59e0b' : '#ef4444'}
            strokeWidth="12"
            strokeDasharray="283"
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{occupancyRate}%</span>
        </div>
      </div>
      <p className={`text-sm mt-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Occupancy Rate</p>
    </div>
  );
};

export default OccupancyGauge;
