// TenantPaymentPage.jsx
import React from 'react';
import AppLayout from '../components/common/AppLayout';
import Button from '../components/common/Button';
import {
  OverviewStat,
  StatusBadge,
  BadgeChip,
  PaymentMethod,
  PlusIcon,
  formatCurrency,
  formatDateShort,
} from '../components/payment';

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

export default PaymentPage;
