import React, { useState, useEffect } from 'react';
import Button from '../common/Button';
import { formatCurrency, formatDateShort, statusConfig } from './paymentUtils';

/**
 * Modal for tenants to make a payment from unpaid invoices.
 * Based on business flow: Tenant selects an unpaid invoice and pays it.
 */
const MakePaymentModal = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  isSubmitting,
  unpaidInvoices = [],
  loadingInvoices = false 
}) => {
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');

  // Reset selection when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setSelectedInvoice(null);
      setPaymentMethod('Bank Transfer');
    }
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    
    // Per business flow: POST /api/payment/from-invoice with { invoiceId, paymentMethod }
    onSubmit({
      invoiceId: selectedInvoice.id,
      paymentMethod: paymentMethod,
    });
  };

  const getInvoiceStatusBadge = (status) => {
    const config = statusConfig[status?.toLowerCase()] || statusConfig.due;
    return (
      <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${config.badgeClasses}`}>
        {config.label}
      </span>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Make a Payment</h2>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <p className="text-purple-100 text-sm mt-1">Select an invoice to pay</p>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Unpaid Invoices List */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Unpaid Invoices
              </label>
              
              {loadingInvoices ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                </div>
              ) : unpaidInvoices.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                  <svg className="w-12 h-12 mx-auto text-gray-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-gray-500 font-medium">No unpaid invoices</p>
                  <p className="text-gray-400 text-sm mt-1">All your invoices are paid!</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {unpaidInvoices.map((invoice) => (
                    <div
                      key={invoice.id}
                      onClick={() => setSelectedInvoice(invoice)}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        selectedInvoice?.id === invoice.id
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900">
                              {invoice.description || `Invoice #${invoice.id?.slice(0, 8)}`}
                            </span>
                            {getInvoiceStatusBadge(invoice.status)}
                          </div>
                          <p className="text-sm text-gray-500 mt-1">
                            Due: {formatDateShort(invoice.dueDate)}
                          </p>
                          {invoice.propertyTitle && (
                            <p className="text-xs text-gray-400 mt-0.5">
                              {invoice.propertyTitle}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <span className="font-semibold text-gray-900">
                            {formatCurrency(invoice.amount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Payment Method */}
            {unpaidInvoices.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'Bank Transfer', label: 'Bank Transfer', icon: '🏦' },
                    { value: 'Credit Card', label: 'Credit Card', icon: '💳' },
                    { value: 'E-Wallet', label: 'E-Wallet', icon: '📱' },
                    { value: 'Cash', label: 'Cash', icon: '💵' },
                  ].map((method) => (
                    <button
                      key={method.value}
                      type="button"
                      onClick={() => setPaymentMethod(method.value)}
                      className={`p-3 rounded-lg border-2 transition-all text-left ${
                        paymentMethod === method.value
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span className="text-lg mr-2">{method.icon}</span>
                      <span className="text-sm font-medium">{method.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Selected Invoice Summary */}
            {selectedInvoice && (
              <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                <h4 className="text-sm font-medium text-purple-900 mb-2">Payment Summary</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-purple-700">Invoice</span>
                    <span className="text-purple-900 font-medium">
                      {selectedInvoice.description || `#${selectedInvoice.id?.slice(0, 8)}`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-purple-700">Amount</span>
                    <span className="text-purple-900 font-semibold">
                      {formatCurrency(selectedInvoice.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-purple-700">Method</span>
                    <span className="text-purple-900">{paymentMethod}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || !selectedInvoice || unpaidInvoices.length === 0}
                className="flex-1"
              >
                {isSubmitting ? 'Processing...' : 'Pay Now'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MakePaymentModal;
