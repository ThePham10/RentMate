import React from 'react';
import Button from '../common/Button';
import PaymentTable from './PaymentTable';
import { OverviewStat, StatusBadge, BadgeChip, PlusIcon } from './index';
import { formatDate, formatPrice } from '../../utils/constants';

/**
 * Payment view for tenant users.
 * Based on business flow: Shows unpaid invoices, payment history, and allows making payments
 */
const TenantPaymentView = ({ 
  payments, 
  loading, 
  onMakePayment,
  unpaidInvoices = [],
  loadingInvoices = false 
}) => {
  const totalPaid = payments
    .filter((p) => p.status === 'paid' || p.status === 'PAID')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const outstanding = unpaidInvoices.reduce((sum, inv) => sum + (inv.amount || 0), 0);

  const nextDueInvoice = unpaidInvoices
    .filter((inv) => inv.status === 'UNPAID' || inv.status === 'unpaid')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0];
  
  const overdueInvoices = unpaidInvoices.filter(
    (inv) => inv.status === 'OVERDUE' || inv.status === 'overdue'
  );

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
            {overdueInvoices.length > 0 && (
              <BadgeChip variant="warning">
                {overdueInvoices.length} Overdue
              </BadgeChip>
            )}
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
          <OverviewStat label="Total Paid" value={formatPrice(totalPaid)} />
          <OverviewStat label="Outstanding" value={formatPrice(outstanding)} />
          <OverviewStat 
            label="Next Due" 
            value={nextDueInvoice ? formatDate(nextDueInvoice.dueDate) : '—'} 
            isEmphasis 
          />
        </div>
      </section>

      {/* Unpaid Invoices Section */}
      {unpaidInvoices.length > 0 && (
        <section className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <h2 className="text-sm font-semibold text-slate-900">Unpaid Invoices</h2>
            <span className="text-xs font-medium text-slate-500">
              {unpaidInvoices.length} pending
            </span>
          </div>

          <div className="mt-4">
            {loadingInvoices ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              </div>
            ) : (
              <div className="space-y-3">
                {unpaidInvoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className={`flex items-center justify-between p-4 rounded-lg border ${
                      invoice.status === 'OVERDUE' || invoice.status === 'overdue'
                        ? 'border-rose-200 bg-rose-50'
                        : 'border-amber-200 bg-amber-50'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-900">
                          {invoice.description || `Monthly Rent`}
                        </span>
                        <StatusBadge status={invoice.status?.toLowerCase() || 'due'} />
                      </div>
                      <p className="text-sm text-slate-600 mt-1">
                        Due: {formatDate(invoice.dueDate)}
                        {invoice.propertyTitle && (
                          <span className="text-slate-400"> • {invoice.propertyTitle}</span>
                        )}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-slate-900">
                        {formatPrice(invoice.amount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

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
