// PaymentPage.jsx - Role-based payment tracking for Tenant, Landlord, and Property Manager
import React, { useState, useEffect, useCallback } from 'react';
import AppLayout from '../components/common/AppLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import paymentService from '../services/paymentService';
import invoiceService from '../services/invoiceService';
import {
  MakePaymentModal,
  TenantPaymentView,
  LandlordPaymentView,
} from '../components/payment';
// Backend handles notification creation - commented out frontend fallback
// import { notifyPaymentReceived } from '../components/notification';

// -----------------------------------------------------------------------------
// Main Payment Page Component
// -----------------------------------------------------------------------------
function PaymentPage() {
  const { user } = useAuth();
  const toast = useToast();
  
  // Payment data state
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Invoice data state (for tenants)
  const [unpaidInvoices, setUnpaidInvoices] = useState([]);
  const [loadingInvoices, setLoadingInvoices] = useState(false);
  
  // Landlord report state
  const [paymentReport, setPaymentReport] = useState(null);
  const [loadingReport, setLoadingReport] = useState(false);
  
  // Modal state
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Determine user role
  const isTenant = user?.roles?.includes('ROLE_TENANT');
  const isLandlord = user?.roles?.includes('ROLE_LANDLORD');
  const isPropertyManager = user?.roles?.includes('ROLE_PROPERTY_MANAGER');

  // Fetch payments based on role
  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      let data;
      if (isTenant) {
        data = await paymentService.getPaymentsByTenant();
      } else if (isLandlord) {
        data = await paymentService.getPaymentsByLandlord(true);
      } else if (isPropertyManager) {
        // Use manager-specific endpoint
        data = await paymentService.getPaymentsByManager();
      }
      // Normalize payment data for display
      const normalizedPayments = normalizePayments(Array.isArray(data) ? data : []);
      setPayments(normalizedPayments);
    } catch (error) {
      console.error('Failed to fetch payments:', error);
      toast.error('Failed to load payment data');
      setPayments([]);
    } finally {
      setLoading(false);
    }
  }, [isTenant, isLandlord, isPropertyManager, toast]);

  // Fetch unpaid invoices for tenants
  const fetchUnpaidInvoices = useCallback(async () => {
    if (!isTenant) return;
    
    setLoadingInvoices(true);
    try {
      const data = await invoiceService.getUnpaidInvoices();
      setUnpaidInvoices(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch unpaid invoices:', error);
      // Don't show error toast for invoices - they might just not exist yet
      setUnpaidInvoices([]);
    } finally {
      setLoadingInvoices(false);
    }
  }, [isTenant]);

  // Fetch landlord/manager payment report
  const fetchLandlordReport = useCallback(async () => {
    if (!isLandlord && !isPropertyManager) return;
    
    setLoadingReport(true);
    try {
      let data;
      if (isLandlord) {
        data = await invoiceService.getLandlordReport();
      } else if (isPropertyManager) {
        // Use manager-specific report endpoint
        data = await invoiceService.getManagerReport();
      }
      setPaymentReport(data);
    } catch (error) {
      console.error('Failed to fetch payment report:', error);
      setPaymentReport(null);
    } finally {
      setLoadingReport(false);
    }
  }, [isLandlord, isPropertyManager]);

  // Initial data fetch
  useEffect(() => {
    fetchPayments();
    
    if (isTenant) {
      fetchUnpaidInvoices();
    } else if (isLandlord || isPropertyManager) {
      fetchLandlordReport();
    }
  }, [fetchPayments, fetchUnpaidInvoices, fetchLandlordReport, isTenant, isLandlord, isPropertyManager]);

  // Handle making a payment from invoice (Tenant only)
  const handleMakePayment = async (paymentData) => {
    setIsSubmitting(true);
    try {
      // Use the new createPaymentFromInvoice method per business flow
      const paymentResult = await paymentService.createPaymentFromInvoice({
        invoiceId: paymentData.invoiceId,
        paymentMethod: paymentData.paymentMethod,
      });
      
      // Backend handles notification creation - commented out frontend fallback
      // if (paymentResult?.receiverId || paymentData.landlordId) {
      //   notifyPaymentReceived(paymentResult?.receiverId || paymentData.landlordId, {
      //     amount: paymentResult?.amount || paymentData.amount,
      //     invoiceId: paymentData.invoiceId,
      //   });
      // }
      
      toast.success('Payment submitted successfully!');
      setIsPaymentModalOpen(false);
      
      // Refresh data after successful payment
      fetchPayments();
      fetchUnpaidInvoices();
    } catch (error) {
      console.error('Payment failed:', error);
      toast.error(error.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open payment modal (invoices already loaded on page mount)
  const handleOpenPaymentModal = () => {
    setIsPaymentModalOpen(true);
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-6xl px-4 pb-10 pt-6 md:px-6">
        {isTenant ? (
          <TenantPaymentView
            payments={payments}
            loading={loading}
            onMakePayment={handleOpenPaymentModal}
            unpaidInvoices={unpaidInvoices}
            loadingInvoices={loadingInvoices}
          />
        ) : (
          <LandlordPaymentView
            payments={payments}
            loading={loading}
            paymentReport={paymentReport}
            loadingReport={loadingReport}
            user={user}
          />
        )}
      </div>

      {/* Make Payment Modal - Tenant Only */}
      {isTenant && (
        <MakePaymentModal
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          onSubmit={handleMakePayment}
          isSubmitting={isSubmitting}
          unpaidInvoices={unpaidInvoices}
          loadingInvoices={loadingInvoices}
        />
      )}
    </AppLayout>
  );
}

// -----------------------------------------------------------------------------
// Helper function to normalize payment data from API
// -----------------------------------------------------------------------------
const normalizePayments = (payments) => {
  return payments.map((payment) => ({
    id: payment.id || payment.transactionId,
    date: payment.createdAt || payment.date || payment.paidDate,
    description: payment.description || getPaymentDescription(payment),
    methodType: getMethodType(payment.paymentMethod),
    methodLabel: payment.paymentMethod || 'Unknown',
    amount: payment.amount || 0,
    status: normalizeStatus(payment.status),
    propertyTitle: payment.propertyTitle || payment.property?.title,
    tenantName: payment.tenantName || payment.tenant?.fullName,
    invoiceId: payment.invoiceId,
    invoiceUrl: payment.invoiceUrl,
  }));
};

const getPaymentDescription = (payment) => {
  if (payment.description) return payment.description;
  if (payment.invoiceId) return `Invoice Payment`;
  return 'Rent Payment';
};

const getMethodType = (method) => {
  if (!method) return 'card';
  const lowerMethod = method.toLowerCase();
  if (lowerMethod.includes('bank') || lowerMethod.includes('transfer')) return 'bank';
  if (lowerMethod.includes('wallet') || lowerMethod.includes('momo')) return 'wallet';
  if (lowerMethod.includes('cash')) return 'cash';
  return 'card';
};

const normalizeStatus = (status) => {
  if (!status) return 'paid';
  const lowerStatus = status.toLowerCase();
  if (lowerStatus === 'paid' || lowerStatus === 'completed' || lowerStatus === 'success') return 'paid';
  if (lowerStatus === 'unpaid' || lowerStatus === 'due' || lowerStatus === 'pending') return 'due';
  if (lowerStatus === 'overdue') return 'overdue';
  if (lowerStatus === 'failed' || lowerStatus === 'rejected') return 'failed';
  return 'paid';
};

export default PaymentPage;
