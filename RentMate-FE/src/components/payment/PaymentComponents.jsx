import { statusConfig } from './paymentUtils';

/**
 * OverviewStat - Displays a statistic card for payment overview.
 */
export function OverviewStat({ label, value, isEmphasis }) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 md:px-5 md:py-4">
      <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </span>
      <span
        className={
          'mt-2 text-lg font-semibold text-slate-900 md:text-xl' +
          (isEmphasis ? ' tracking-tight' : '')
        }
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
  if (status === 'due') {
    return <span className={`${base} bg-amber-400`} />;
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
  const styles =
    variant === 'subtle'
      ? 'border-slate-200 bg-slate-50 text-slate-600'
      : 'border-slate-200 bg-slate-100 text-slate-800';
  return <span className={`${base} ${styles}`}>{children}</span>;
}
