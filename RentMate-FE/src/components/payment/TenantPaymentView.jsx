import React from 'react';
import Button from '../common/Button';
import PaymentTable from './PaymentTable';
import { OverviewStat, BadgeChip, PlusIcon, formatCurrency, formatDateShort } from './index';

/**
 * Payment view for tenant users.
 */
const TenantPaymentView = ({ payments, loading, onMakePayment }) => {
  const totalPaid = payments
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const overdue = payments
    .filter((p) => p.status === 'due' || p.status === 'failed')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const nextDuePayment = payments.find((p) => p.status === 'due');
  const nextDue = nextDuePayment?.date || nextDuePayment?.dueDate || '—';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">My Payments</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your rent payments and view upcoming due dates
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <BadgeChip>Tenant Account</BadgeChip>
            <BadgeChip variant="subtle">Autopay: Off</BadgeChip>
          </div>
        </div>

        <Button variant="primary" size="md" icon={PlusIcon} onClick={onMakePayment}>
          Make a Payment
        </Button>
      </div>

      {/* Overview */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <h2 className="text-sm font-semibold text-slate-900">Overview</h2>
          <span className="text-xs font-medium text-slate-500">This year</span>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <OverviewStat label="Total Paid" value={formatCurrency(totalPaid)} />
          <OverviewStat label="Outstanding" value={formatCurrency(overdue)} />
          <OverviewStat label="Next Due" value={formatDateShort(nextDue)} isEmphasis />
        </div>
      </section>

      {/* Transaction History */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <h2 className="text-sm font-semibold text-slate-900">Payment History</h2>
          <span className="text-xs font-medium text-slate-500">
            {payments.length} transaction{payments.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="mt-4">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            </div>
          ) : (
            <PaymentTable payments={payments} showPropertyColumn />
          )}
        </div>
      </section>
    </div>
  );
};

export default TenantPaymentView;
