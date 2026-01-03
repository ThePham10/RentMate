/**
 * Payment and Invoice status configuration for styling badges.
 * Based on business flow invoice statuses: UNPAID, PAID, OVERDUE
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
  unpaid: {
    label: 'Unpaid',
    badgeClasses: 'bg-amber-50 text-amber-700 border-amber-100',
  },
  overdue: {
    label: 'Overdue',
    badgeClasses: 'bg-rose-50 text-rose-700 border-rose-100',
  },
  failed: {
    label: 'Failed',
    badgeClasses: 'bg-rose-50 text-rose-700 border-rose-100',
  },
  pending: {
    label: 'Pending',
    badgeClasses: 'bg-blue-50 text-blue-700 border-blue-100',
  },
};

/**
 * Format a number as VND currency.
 */
export function formatCurrency(amount) {
  if (typeof amount === 'string') return amount;
  if (amount == null || isNaN(amount)) return '—';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
}

/**
 * Format a date string to short format.
 */
export function formatDateShort(dateString) {
  if (!dateString || dateString === '—') return dateString;
  
  // If it's already formatted (e.g., "Mar 01, 2025"), return as is
  if (typeof dateString === 'string' && dateString.includes(',')) {
    return dateString;
  }
  
  // Try to parse ISO date
  try {
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      });
    }
  } catch {
    // If parsing fails, return original
  }
  
  return dateString;
}
