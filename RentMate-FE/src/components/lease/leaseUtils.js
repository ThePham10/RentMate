/**
 * Format a number as currency for lease forms.
 */
export function formatLeaseCurrency(value) {
  const num = Number(value) || 0;
  return `$${num.toLocaleString()}`;
}
