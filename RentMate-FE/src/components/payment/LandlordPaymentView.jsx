import React, { useState } from 'react';
import PaymentTable from './PaymentTable';
import { OverviewStat, BadgeChip } from './index';
import { formatPrice } from '../../utils/constants';
import { generatePaymentReport } from '../../utils/reportGenerator';
import { DownloadIcon } from '../common/GeneralIcon';

/**
 * Payment view for landlord and property manager users.
 * Based on business flow: Shows payment report with total received, pending, and overdue
 */
const LandlordPaymentView = ({ 
  payments, 
  loading,
  paymentReport = null,
  loadingReport = false,
  user = null,
}) => {
  const [generatingReport, setGeneratingReport] = useState(false);

  // Handle report generation
  const handleGenerateReport = async () => {
    setGeneratingReport(true);
    try {
      generatePaymentReport({
        payments,
        paymentReport,
        user,
      });
    } catch (error) {
      console.error('Failed to generate report:', error);
    } finally {
      setGeneratingReport(false);
    }
  };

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
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Payment Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track rent payments from your tenants across all properties
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <BadgeChip>Landlord Dashboard</BadgeChip>
            {overdue > 0 && (
              <BadgeChip variant="warning">
                {formatPrice(overdue)} Overdue
              </BadgeChip>
            )}
          </div>
        </div>

        {/* Generate Report Button */}
        <button
          onClick={handleGenerateReport}
          disabled={generatingReport || loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white text-sm font-medium rounded-xl shadow-sm transition-colors"
        >
          {generatingReport ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Generating...
            </>
          ) : (
            <>
              <DownloadIcon className="h-4 w-4" />
              Download Report
            </>
          )}
        </button>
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
              <OverviewStat label="Total Received" value={formatPrice(totalReceived)} />
              <OverviewStat label="Pending" value={formatPrice(pending)} />
              <OverviewStat label="Overdue" value={formatPrice(overdue)} isWarning={overdue > 0} />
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
                  <p className="text-sm text-slate-500">{payment.propertyTitle || 'Property'}</p>
                </div>
                <span className="font-semibold text-rose-600">{formatPrice(payment.amount)}</span>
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
