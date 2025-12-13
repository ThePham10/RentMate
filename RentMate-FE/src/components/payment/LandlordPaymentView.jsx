import React from 'react';
import PaymentTable from './PaymentTable';
import { OverviewStat, BadgeChip, formatCurrency } from './index';

/**
 * Payment view for landlord and property manager users.
 */
const LandlordPaymentView = ({ payments, loading }) => {
  const totalReceived = payments
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const pending = payments
    .filter((p) => p.status === 'due')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const failedPayments = payments.filter((p) => p.status === 'failed').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Payment Management</h1>
        <p className="mt-1 text-sm text-slate-500">
          Track rent payments from your tenants across all properties
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <BadgeChip>Landlord Dashboard</BadgeChip>
        </div>
      </div>

      {/* Overview Cards */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <h2 className="text-sm font-semibold text-slate-900">Revenue Overview</h2>
          <span className="text-xs font-medium text-slate-500">All time</span>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-4">
          <OverviewStat label="Total Received" value={formatCurrency(totalReceived)} />
          <OverviewStat label="Pending" value={formatCurrency(pending)} />
          <OverviewStat label="Failed Payments" value={failedPayments.toString()} />
          <OverviewStat label="Total Transactions" value={payments.length.toString()} isEmphasis />
        </div>
      </section>

      {/* All Payments Table */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <h2 className="text-sm font-semibold text-slate-900">All Payments</h2>
          <span className="text-xs font-medium text-slate-500">
            {payments.length} payment{payments.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="mt-4">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            </div>
          ) : (
            <PaymentTable payments={payments} showTenantColumn showPropertyColumn />
          )}
        </div>
      </section>
    </div>
  );
};

export default LandlordPaymentView;
