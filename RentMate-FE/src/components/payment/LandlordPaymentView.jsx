import React from 'react';
import PaymentTable from './PaymentTable';
import { OverviewStat, BadgeChip, formatCurrency } from './index';

/**
 * Payment view for landlord and property manager users.
 * Based on business flow: Shows payment report with total received, pending, and overdue
 */
const LandlordPaymentView = ({ 
  payments, 
  loading,
  paymentReport = null,
  loadingReport = false 
}) => {
  // Use payment report data if available, otherwise calculate from payments
  const totalReceived = paymentReport?.totalReceived ?? payments
    .filter((p) => p.status === 'paid' || p.status === 'PAID')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const pending = paymentReport?.totalPending ?? payments
    .filter((p) => p.status === 'UNPAID' || p.status === 'unpaid' || p.status === 'due')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const overdue = paymentReport?.totalOverdue ?? payments
    .filter((p) => p.status === 'OVERDUE' || p.status === 'overdue')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const failedPayments = payments.filter(
    (p) => p.status === 'failed' || p.status === 'FAILED'
  ).length;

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
          {overdue > 0 && (
            <BadgeChip variant="warning">
              {formatCurrency(overdue)} Overdue
            </BadgeChip>
          )}
        </div>
      </div>

      {/* Overview Cards */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <h2 className="text-sm font-semibold text-slate-900">Revenue Overview</h2>
          <span className="text-xs font-medium text-slate-500">All time</span>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-4">
          {loadingReport ? (
            <div className="col-span-4 flex justify-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"></div>
            </div>
          ) : (
            <>
              <OverviewStat label="Total Received" value={formatCurrency(totalReceived)} />
              <OverviewStat label="Pending" value={formatCurrency(pending)} />
              <OverviewStat label="Overdue" value={formatCurrency(overdue)} isWarning={overdue > 0} />
              <OverviewStat label="Total Transactions" value={payments.length.toString()} isEmphasis />
            </>
          )}
        </div>
      </section>

      {/* Overdue Payments Alert */}
      {paymentReport?.overduePayments?.length > 0 && (
        <section className="bg-rose-50 rounded-2xl border border-rose-200 p-5 md:p-6">
          <div className="flex items-center gap-2 mb-4">
            <svg className="w-5 h-5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h2 className="text-sm font-semibold text-rose-900">Overdue Payments</h2>
          </div>
          <div className="space-y-2">
            {paymentReport.overduePayments.slice(0, 5).map((payment, index) => (
              <div key={index} className="flex justify-between items-center bg-white rounded-lg p-3 border border-rose-100">
                <div>
                  <span className="font-medium text-slate-900">{payment.tenantName || 'Tenant'}</span>
                  <p className="text-sm text-slate-500">{payment.propertyTitle || 'Property'}</p>
                </div>
                <span className="font-semibold text-rose-600">{formatCurrency(payment.amount)}</span>
              </div>
            ))}
          </div>
        </section>
      )}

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
