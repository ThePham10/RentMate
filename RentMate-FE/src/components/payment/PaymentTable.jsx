import React from 'react';
import { StatusBadge, PaymentMethod, formatCurrency, formatDateShort } from './index';

/**
 * Reusable payment table component for displaying payment records.
 */
const PaymentTable = ({ payments, showTenantColumn = false, showPropertyColumn = false }) => {
  if (!payments || payments.length === 0) {
    return (
      <div className="text-center py-12">
        <svg className="w-12 h-12 mx-auto text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
        <p className="text-gray-500">No payment records found</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-xs font-medium uppercase tracking-wide text-slate-500">
            <th className="py-3 pr-4 text-left">Date</th>
            {showTenantColumn && <th className="py-3 pr-4 text-left">Tenant</th>}
            {showPropertyColumn && <th className="py-3 pr-4 text-left">Property</th>}
            <th className="py-3 pr-4 text-left">Description</th>
            <th className="py-3 pr-4 text-left">Method</th>
            <th className="py-3 pr-4 text-right">Amount</th>
            <th className="py-3 pl-4 text-left">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {payments.map((payment) => (
            <tr key={payment.id} className="align-middle hover:bg-slate-50 transition-colors">
              <td className="whitespace-nowrap py-3 pr-4 text-sm font-medium text-slate-900">
                {payment.date || formatDateShort(payment.createdAt)}
              </td>
              {showTenantColumn && (
                <td className="py-3 pr-4 text-sm text-slate-700">
                  {payment.tenantName || payment.tenant?.fullName || '—'}
                </td>
              )}
              {showPropertyColumn && (
                <td className="py-3 pr-4 text-sm text-slate-700">
                  {payment.propertyTitle || payment.property?.title || '—'}
                </td>
              )}
              <td className="py-3 pr-4 text-sm text-slate-900">
                {payment.description || '—'}
              </td>
              <td className="py-3 pr-4">
                <PaymentMethod
                  type={payment.methodType || payment.paymentMethod || 'card'}
                  label={payment.methodLabel || payment.paymentMethod || '—'}
                />
              </td>
              <td className="whitespace-nowrap py-3 pr-4 text-right text-sm font-semibold text-slate-900">
                {formatCurrency(payment.amount)}
              </td>
              <td className="py-3 pl-4">
                <StatusBadge status={payment.status || 'paid'} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PaymentTable;
