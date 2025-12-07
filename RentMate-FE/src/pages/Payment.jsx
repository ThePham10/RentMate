// TenantPaymentPage.jsx
import React from 'react';
import AppLayout from '../components/common/AppLayout';
import Button from '../components/common/Button';

const payments = [
  {
    id: 1,
    date: 'Mar 01, 2025',
    description: 'March Rent',
    methodType: 'card',
    methodLabel: 'Visa •• 4242',
    amount: 1950,
    status: 'due',
  },
  {
    id: 2,
    date: 'Feb 20, 2025',
    description: 'Partial Payment',
    methodType: 'bank',
    methodLabel: 'Bank transfer',
    amount: 450,
    status: 'paid',
  },
  {
    id: 3,
    date: 'Feb 01, 2025',
    description: 'February Rent',
    methodType: 'ach',
    methodLabel: 'ACH •• 1180',
    amount: 1900,
    status: 'paid',
  },
  {
    id: 4,
    date: 'Jan 01, 2025',
    description: 'January Rent',
    methodType: 'card',
    methodLabel: 'Visa •• 4242',
    amount: 1900,
    status: 'failed',
  },
  {
    id: 5,
    date: 'Dec 01, 2024',
    description: 'December Rent',
    methodType: 'wallet',
    methodLabel: 'Wallet',
    amount: 1900,
    status: 'paid',
  },
];

const statusConfig = {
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

function PaymentPage() {
  const totalPaid = payments
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);

  const overdue = payments
    .filter((p) => p.status === 'due')
    .reduce((sum, p) => sum + p.amount, 0);

  const nextDue = payments.find((p) => p.status === 'due')?.date ?? '—';

  const handleAddPayment = () => {
    // TODO: open add-payment modal / navigate to add-payment flow
    // For now this is just a placeholder.
    console.log('Add payment clicked');
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-6xl space-y-6 px-4 pb-10 pt-6 md:px-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Rent Payment Tracking
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Track rent status and view upcoming due dates with clear charts and history
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <BadgeChip>Lease: Jan–Dec 2025</BadgeChip>
              <BadgeChip variant="subtle">Autopay: Off</BadgeChip>
            </div>
          </div>

          <Button
            variant="primary"
            size="md"
            icon={PlusIcon}
            onClick={handleAddPayment}
          >
            Add payment
          </Button>
        </div>

        {/* Overview */}
        <section className="card border border-slate-200 bg-white p-5 md:p-6">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <h2 className="text-sm font-semibold text-slate-900">Overview</h2>
            <span className="text-xs font-medium text-slate-500">This year</span>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <OverviewStat
              label="Total paid"
              value={formatCurrency(totalPaid)}
            />
            <OverviewStat
              label="Overdue"
              value={formatCurrency(overdue)}
            />
            <OverviewStat
              label="Next due"
              value={formatDateShort(nextDue)}
              isEmphasis
            />
          </div>
        </section>

        {/* Transaction history */}
        <section className="card border border-slate-200 bg-white p-5 md:p-6">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Transaction History
            </h2>
            <span className="text-xs font-medium text-slate-500">
              Last 6 months
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium uppercase tracking-wide text-slate-500">
                  <th className="py-2 pr-4 text-left">Date</th>
                  <th className="py-2 pr-4 text-left">Description</th>
                  <th className="py-2 pr-4 text-left">Method</th>
                  <th className="py-2 pr-4 text-right">Amount</th>
                  <th className="py-2 pl-4 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((payment) => (
                  <tr key={payment.id} className="align-middle">
                    <td className="whitespace-nowrap py-3 pr-4 text-sm font-medium text-slate-900">
                      {payment.date}
                    </td>
                    <td className="py-3 pr-4 text-sm text-slate-900">
                      {payment.description}
                    </td>
                    <td className="py-3 pr-4">
                      <PaymentMethod
                        type={payment.methodType}
                        label={payment.methodLabel}
                      />
                    </td>
                    <td className="whitespace-nowrap py-3 pr-4 text-right text-sm font-semibold text-slate-900">
                      {formatCurrency(payment.amount)}
                    </td>
                    <td className="py-3 pl-4">
                      <StatusBadge status={payment.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}

/* Helper components */

function OverviewStat({ label, value, isEmphasis }) {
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

function StatusBadge({ status }) {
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

function StatusDot({ status }) {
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

function PaymentMethod({ type, label }) {
  const Icon =
    type === 'bank'
      ? BankIcon
      : type === 'ach'
      ? AchIcon
      : type === 'wallet'
      ? WalletIcon
      : CardIcon;

  return (
    <div className="flex items-center gap-2 text-sm text-slate-700">
      <Icon className="h-4 w-4" />
      <span className="font-medium">{label}</span>
    </div>
  );
}

function BadgeChip({ children, variant = 'solid' }) {
  const base =
    'inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium';
  const styles =
    variant === 'subtle'
      ? 'border-slate-200 bg-slate-50 text-slate-600'
      : 'border-slate-200 bg-slate-100 text-slate-800';
  return <span className={`${base} ${styles}`}>{children}</span>;
}

/* Icons */

function PlusIcon(props) {
  return (
    <svg
      {...props}
      viewBox="0 0 20 20"
      fill="none"
      className={`h-4 w-4 ${props.className ?? ''}`}
    >
      <path
        d="M10 4.167v11.666M4.167 10h11.666"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CardIcon(props) {
  return (
    <svg
      {...props}
      viewBox="0 0 20 20"
      fill="none"
      className={`h-4 w-4 ${props.className ?? ''}`}
    >
      <rect
        x="2.5"
        y="4.5"
        width="15"
        height="11"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M2.5 8h15"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M6 12h3"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BankIcon(props) {
  return (
    <svg
      {...props}
      viewBox="0 0 20 20"
      fill="none"
      className={`h-4 w-4 ${props.className ?? ''}`}
    >
      <path
        d="M3 8.5h14M4.5 8.5v6M7.5 8.5v6M10.5 8.5v6M13.5 8.5v6M16.5 8.5v6M3 15h14M3 8l7-4 7 4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AchIcon(props) {
  return (
    <svg
      {...props}
      viewBox="0 0 20 20"
      fill="none"
      className={`h-4 w-4 ${props.className ?? ''}`}
    >
      <rect
        x="3"
        y="4"
        width="14"
        height="12"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M6 8h8M6 11h5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function WalletIcon(props) {
  return (
    <svg
      {...props}
      viewBox="0 0 20 20"
      fill="none"
      className={`h-4 w-4 ${props.className ?? ''}`}
    >
      <rect
        x="3"
        y="5"
        width="14"
        height="10"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M13.5 10.5h2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M3 7.5h11a2 2 0 0 0 2-2V5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* Formatting helpers */

function formatCurrency(amount) {
  if (typeof amount === 'string') return amount;
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDateShort(dateString) {
  // Already formatted in the mock data ("Mar 01, 2025"), just strip the year.
  if (!dateString || dateString === '—') return dateString;
  const parts = dateString.split(',');
  return parts[0] ?? dateString;
}

export default PaymentPage;
