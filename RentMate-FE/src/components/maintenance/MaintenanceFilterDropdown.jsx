// MaintenanceFilterDropdown.jsx
import React from 'react';
import { ChevronDownIcon } from '../common/GeneralIcon';

function MaintenanceFilterDropdown({ value, onChange }) {
  return (
    <div>
      <label className="sr-only">Filter requests</label>
      <div className="inline-flex items-center gap-2">
        <span className="text-xs font-medium text-slate-500">Filter:</span>
        <div className="relative">
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="h-9 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-xs font-medium text-slate-700 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
          >
            <option value="all">All Requests</option>
            <option value="open">Open (Pending + In Progress)</option>
            <option value="resolved">Resolved</option>
          </select>
          <ChevronDownIcon className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
        </div>
      </div>
    </div>
  );
}

export default MaintenanceFilterDropdown;
