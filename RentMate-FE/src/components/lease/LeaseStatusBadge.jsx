import React from 'react';

const statusConfig = {
  ACTIVE: { label: 'Active', classes: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  RENTED: { label: 'Active', classes: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  PENDING: { label: 'Pending', classes: 'bg-amber-50 text-amber-700 border-amber-100' },
  INACTIVE: { label: 'Inactive', classes: 'bg-slate-50 text-slate-700 border-slate-200' },
  ENDED: { label: 'Ended', classes: 'bg-slate-50 text-slate-700 border-slate-200' },
};

function LeaseStatusBadge({ status, className = '' }) {
  const key = (status || 'ACTIVE').toUpperCase();
  const cfg = statusConfig[key] || statusConfig.ACTIVE;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${cfg.classes} ${className}`.trim()}
    >
      <span className="h-2 w-2 rounded-full bg-current" />
      {cfg.label}
    </span>
  );
}

export default LeaseStatusBadge;
