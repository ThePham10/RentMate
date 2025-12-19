/**
 * Payment status configuration for styling badges.
 */
export const statusConfig = {
  paid: {
    label: 'Paid',
    badgeClasses: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  },
  due: {
    label: 'Due',
    badgeClasses: 'bg-amber-50 text-amber-700 border-amber-100',
  },
  failed: {
    label: 'Failed',
    badgeClasses: 'bg-rose-50 text-rose-700 border-rose-100',
  },
};

/**
 * Format a number as currency.
 */
export function formatCurrency(amount) {
  if (typeof amount === 'string') return amount;
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format a date string to short format (without year).
 */
export function formatDateShort(dateString) {
  // Already formatted in the mock data ("Mar 01, 2025"), just strip the year.
  if (!dateString || dateString === '—') return dateString;
  const parts = dateString.split(',');
  return parts[0] ?? dateString;
}
