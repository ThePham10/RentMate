import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AppLayout from '../../components/common/AppLayout';
import Button from '../../components/common/Button';

const landlordLeaseMock = {
  id: 1,
  propertyTitle: 'Modern 2BR Apartment',
  propertyAddress: '123 Main St',
  city: 'Melbourne',
  status: 'ACTIVE',
  startDate: 'Jan 01, 2025',
  endDate: 'Dec 31, 2025',
  rentPerMonth: 1800,
  deposit: 1800,
  tenantName: 'John Smith',
  tenantEmail: 'john.tenant@example.com',
  invoices: [
    {
      id: 'INV-2025-001',
      date: 'Jan 01, 2025',
      description: 'Deposit + January Rent',
      amount: 3600,
      status: 'PAID',
    },
    {
      id: 'INV-2025-002',
      date: 'Feb 01, 2025',
      description: 'February Rent',
      amount: 1800,
      status: 'PAID',
    },
    {
      id: 'INV-2025-003',
      date: 'Mar 01, 2025',
      description: 'March Rent',
      amount: 1800,
      status: 'DUE',
    },
  ],
};

const invoiceStatusStyles = {
  PAID: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  DUE: 'bg-amber-50 text-amber-700 border-amber-100',
  FAILED: 'bg-rose-50 text-rose-700 border-rose-100',
};

const leaseStatusStyles = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  PENDING: 'bg-amber-50 text-amber-700 border-amber-100',
  ENDED: 'bg-slate-50 text-slate-600 border-slate-200',
};

function LandlordLeaseDetail() {
  const { propertyId, leaseId } = useParams();
  const navigate = useNavigate();

  // In a real app, fetch lease by propertyId + leaseId
  const lease = landlordLeaseMock;

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl px-4 py-8">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold text-gray-900">
                  Lease with {lease.tenantName}
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                    leaseStatusStyles[lease.status] || leaseStatusStyles.ACTIVE
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-current" />
                  {lease.status}
                </span>
              </div>
              <p className="text-sm text-gray-600">
                {lease.propertyTitle} · {lease.propertyAddress}, {lease.city}
              </p>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <Meta label="Lease period" value={`${lease.startDate} – ${lease.endDate}`} />
                <Meta
                  label="Rent per month"
                  value={`$${lease.rentPerMonth.toLocaleString()}`}
                />
                <Meta
                  label="Deposit"
                  value={`$${lease.deposit.toLocaleString()}`}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2 w-full md:w-48">
              <Button
                className="w-full"
                variant="outline"
                onClick={() => navigate(`/messages`)}
              >
                Message tenant
              </Button>
              <Button
                className="w-full"
                variant="secondary"
                onClick={() => console.log('End lease')}
              >
                End lease
              </Button>
            </div>
          </div>
        </div>

        {/* Main content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: tenant & lease info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tenant info */}
            <section className="bg-white rounded-lg shadow-sm p-5">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">
                Tenant information
              </h2>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-purple-500 text-white flex items-center justify-center text-sm font-semibold">
                  {lease.tenantName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {lease.tenantName}
                  </p>
                  <p className="text-xs text-gray-500">{lease.tenantEmail}</p>
                </div>
              </div>
            </section>

            {/* Lease details */}
            <section className="bg-white rounded-lg shadow-sm p-5">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">
                Lease details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <Meta label="Property" value={lease.propertyTitle} />
                <Meta label="Address" value={`${lease.propertyAddress}, ${lease.city}`} />
                <Meta label="Rent" value={`$${lease.rentPerMonth.toLocaleString()} /month`} />
                <Meta label="Deposit" value={`$${lease.deposit.toLocaleString()}`} />
              </div>
            </section>
          </div>

          {/* Right: payments */}
          <div className="lg:col-span-1 space-y-6">
            <section className="bg-white rounded-lg shadow-sm p-5">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">
                Payment history
              </h2>
              {lease.invoices.length === 0 ? (
                <p className="text-sm text-gray-500">No invoices yet.</p>
              ) : (
                <div className="space-y-2">
                  {lease.invoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="border border-gray-100 rounded-lg px-3 py-2 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-xs font-medium text-gray-900">
                          {inv.date}
                        </p>
                        <p className="text-xs text-gray-500">{inv.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900">
                          ${inv.amount.toLocaleString()}
                        </p>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                            invoiceStatusStyles[inv.status] ||
                            invoiceStatusStyles.DUE
                          }`}
                        >
                          {inv.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function Meta({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-medium text-gray-900">{value}</p>
    </div>
  );
}

export default LandlordLeaseDetail;
