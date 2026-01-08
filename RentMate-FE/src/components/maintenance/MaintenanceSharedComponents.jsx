// MaintenanceSharedComponents.jsx
import React from 'react';

const PRIORITY_CONFIG = {
  high: {
    label: 'high',
    classes: 'bg-amber-100 text-amber-800',
  },
  medium: {
    label: 'medium',
    classes: 'bg-yellow-100 text-yellow-800',
  },
  low: {
    label: 'low',
    classes: 'bg-slate-100 text-slate-700',
  },
};

const STATUS_CONFIG = {
  pending: {
    label: 'pending',
    classes: 'bg-slate-50 text-slate-700 border-slate-200',
  },
  in_progress: {
    label: 'in progress',
    classes: 'bg-primary-50 text-primary-700 border-primary-100',
  },
  resolved: {
    label: 'resolved',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  },
  done: {
    label: 'completed',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  },
};

export function PriorityBadge({ priority }) {
  const cfg = PRIORITY_CONFIG[priority] ?? PRIORITY_CONFIG.low;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${cfg.classes}`}
    >
      {cfg.label}
    </span>
  );
}

export function StatusPill({ status }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${cfg.classes}`}
    >
      <StatusDot status={status} />
      {cfg.label}
    </span>
  );
}

function StatusDot({ status }) {
  const base = 'h-2 w-2 rounded-full';
  if (status === 'resolved' || status === 'done') return <span className={`${base} bg-emerald-500`} />;
  if (status === 'in_progress') return <span className={`${base} bg-primary-500`} />;
  return <span className={`${base} bg-slate-400`} />;
}

export function StatsCard({ label, value, helper, icon: Icon }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm md:px-5 md:py-4">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {label}
        </p>
        <p className="mt-1 text-xl font-semibold text-slate-900">{value}</p>
        {helper && (
          <p className="mt-1 text-xs text-slate-500">{helper}</p>
        )}
      </div>
      {Icon && (
        <div className="rounded-full bg-slate-50 p-2 text-slate-400">
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
  );
}
