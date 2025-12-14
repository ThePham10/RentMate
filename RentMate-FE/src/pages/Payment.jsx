// PaymentPage.jsx - Role-based payment tracking for Tenant, Landlord, and Property Manager
import React, { useState, useEffect, useCallback } from 'react';
import AppLayout from '../components/common/AppLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import paymentService from '../services/paymentService';
import {
  MakePaymentModal,
  TenantPaymentView,
  LandlordPaymentView,
} from '../components/payment';

// -----------------------------------------------------------------------------
// Main Payment Page Component
// -----------------------------------------------------------------------------
function PaymentPage() {
  const { user } = useAuth();
  const toast = useToast();
  
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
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
      // let data;
      // if (isTenant) {
      //   data = await paymentService.getPaymentsByTenant();
      // } else if (isLandlord || isPropertyManager) {
      //   data = await paymentService.getPaymentsByLandlord();
      // }
      // setPayments(Array.isArray(data) ? data : []);
      setPayments(getMockPayments(isTenant));
    } catch (error) {
      console.error('Failed to fetch payments:', error);
      toast.error('Failed to load payment data');
      // Use mock data for demo if API not available
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTenant, isLandlord, isPropertyManager]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  // Handle making a payment (Tenant only)
  const handleMakePayment = async (paymentData) => {
    setIsSubmitting(true);
    try {
      await paymentService.createPayment({
        ...paymentData,
        amount: parseFloat(paymentData.amount),
      });
      toast.success('Payment submitted successfully!');
      setIsPaymentModalOpen(false);
      fetchPayments(); // Refresh payments
    } catch (error) {
      console.error('Payment failed:', error);
      toast.error('Payment failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-6xl px-4 pb-10 pt-6 md:px-6">
        {isTenant ? (
          <TenantPaymentView
            payments={payments}
            loading={loading}
            onMakePayment={() => setIsPaymentModalOpen(true)}
          />
        ) : (
          <LandlordPaymentView
            payments={payments}
            loading={loading}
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
        />
      )}
    </AppLayout>
  );
}

// -----------------------------------------------------------------------------
// Mock data for demo (when API is not available)
// -----------------------------------------------------------------------------
const getMockPayments = (isTenant) => {
  const basePayments = [
    {
      id: 1,
      date: 'Dec 01, 2025',
      description: 'December Rent',
      methodType: 'card',
      methodLabel: 'Visa •• 4242',
      amount: 15000000,
      status: 'due',
      propertyTitle: 'Modern Apartment D1',
      tenantName: 'John Doe',
    },
    {
      id: 2,
      date: 'Nov 15, 2025',
      description: 'Late Fee',
      methodType: 'bank',
      methodLabel: 'Bank transfer',
      amount: 500000,
      status: 'paid',
      propertyTitle: 'Modern Apartment D1',
      tenantName: 'John Doe',
    },
    {
      id: 3,
      date: 'Nov 01, 2025',
      description: 'November Rent',
      methodType: 'card',
      methodLabel: 'Visa •• 4242',
      amount: 15000000,
      status: 'paid',
      propertyTitle: 'Modern Apartment D1',
      tenantName: 'John Doe',
    },
    {
      id: 4,
      date: 'Oct 01, 2025',
      description: 'October Rent',
      methodType: 'wallet',
      methodLabel: 'MoMo Wallet',
      amount: 15000000,
      status: 'paid',
      propertyTitle: 'Modern Apartment D1',
      tenantName: 'John Doe',
    },
    {
      id: 5,
      date: 'Sep 01, 2025',
      description: 'September Rent',
      methodType: 'card',
      methodLabel: 'Visa •• 4242',
      amount: 15000000,
      status: 'failed',
      propertyTitle: 'Cozy Studio Q3',
      tenantName: 'Jane Smith',
    },
  ];

  // For landlord view, add more variety
  if (!isTenant) {
    return [
      ...basePayments,
      {
        id: 6,
        date: 'Dec 01, 2025',
        description: 'December Rent',
        methodType: 'bank',
        methodLabel: 'Bank transfer',
        amount: 12000000,
        status: 'due',
        propertyTitle: 'Cozy Studio Q3',
        tenantName: 'Jane Smith',
      },
      {
        id: 7,
        date: 'Nov 01, 2025',
        description: 'November Rent',
        methodType: 'bank',
        methodLabel: 'Bank transfer',
        amount: 12000000,
        status: 'paid',
        propertyTitle: 'Cozy Studio Q3',
        tenantName: 'Jane Smith',
      },
    ];
  }

  return basePayments;
};

export default PaymentPage;
