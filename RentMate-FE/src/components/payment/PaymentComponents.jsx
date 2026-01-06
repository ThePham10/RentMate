import { statusConfig } from './paymentUtils';

/**
 * OverviewStat - Displays a statistic card for payment overview.
 */
export function OverviewStat({ label, value, isEmphasis, isWarning }) {
  return (
    <div className={`flex flex-col justify-between rounded-xl border px-4 py-3 md:px-5 md:py-4 ${
      isWarning 
        ? 'border-rose-200 bg-rose-50' 
        : 'border-slate-100 bg-slate-50'
    }`}>
      <span className={`text-xs font-medium uppercase tracking-wide ${
        isWarning ? 'text-rose-600' : 'text-slate-500'
      }`}>
        {label}
      </span>
      <span
        className={`mt-2 text-lg font-semibold md:text-xl ${
          isWarning 
            ? 'text-rose-700' 
            : 'text-slate-900'
        }${isEmphasis ? ' tracking-tight' : ''}`}
      >
        {value}
      </span>
    </div>
  );
}

/**
 * StatusDot - Colored dot indicator for payment status.
 */
export function StatusDot({ status }) {
  const base = 'h-2 w-2 rounded-full';
  if (status === 'paid') {
    return <span className={`${base} bg-emerald-500`} />;
  }
  if (status === 'due' || status === 'unpaid') {
    return <span className={`${base} bg-amber-400`} />;
  }
  if (status === 'overdue') {
    return <span className={`${base} bg-rose-500`} />;
  }
  if (status === 'failed') {
    return <span className={`${base} bg-rose-500`} />;
  }
  return <span className={`${base} bg-slate-400`} />;
}

/**
 * StatusBadge - Badge with dot and label for payment status.
 */
export function StatusBadge({ status }) {
  const cfg = statusConfig[status] ?? statusConfig.paid;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${cfg.badgeClasses}`}
    >
      <StatusDot status={status} />
      {cfg.label}
    </span>
  );
}

/**
 * BadgeChip - Small badge/chip for displaying labels.
 */
export function BadgeChip({ children, variant = 'solid' }) {
  const base =
    'inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium';
  
  const styles = {
    solid: 'border-slate-200 bg-slate-100 text-slate-800',
    subtle: 'border-slate-200 bg-slate-50 text-slate-600',
    warning: 'border-rose-200 bg-rose-50 text-rose-700',
  };
  
  return <span className={`${base} ${styles[variant] || styles.solid}`}>{children}</span>;
}
