import React from 'react';

const Logo = ({ size = 40, showText = true, className = '' }) => {
  const px = typeof size === 'number' ? size : parseInt(size, 10) || 40;
  return (
    <div className={`flex items-center ${className}`}>
      <img
        src="/logo.png"
        alt="RentMate logo"
        width={px}
        height={px}
        className="rounded-md object-cover"
      />
      {showText && (
        <div className="ml-3 leading-tight">
          <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            RentMate
          </h1>
          <p className="text-xs text-gray-500">Property Management</p>
        </div>
      )}
    </div>
  );
};

export default Logo;
