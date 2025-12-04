import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AppLayout from '../../components/common/AppLayout';
import Button from '../../components/common/Button';

const mockLeaseDetail = {
  id: 1,
  propertyTitle: 'Modern 2BR Apartment',
  propertyAddress: '123 Main St',
  city: 'Melbourne',
  status: 'ACTIVE', // or PENDING
  startDate: 'Jan 01, 2025',
  endDate: 'Dec 31, 2025',
  rentPerMonth: 1800,
  deposit: 1800,
  landlordName: 'Sarah Johnson',
  landlordEmail: 'sarah.landlord@example.com',
  documents: [
    { id: 1, name: 'Signed Lease Agreement.pdf', uploadedAt: 'Dec 20, 2024' },
    { id: 2, name: 'Condition Report.pdf', uploadedAt: 'Dec 22, 2024' },
  ],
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
  activity: [
    { id: 1, when: 'Dec 18, 2024', text: 'Landlord created lease draft' },
    { id: 2, when: 'Dec 20, 2024', text: 'Lease agreement uploaded' },
    { id: 3, when: 'Jan 01, 2025', text: 'You paid deposit + first month rent' },
  ],
};

const invoiceStatusClasses = {
  PAID: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  DUE: 'bg-amber-50 text-amber-700 border-amber-100',
  FAILED: 'bg-rose-50 text-rose-700 border-rose-100',
};

function TenantLeaseDetail() {
  const { leaseId } = useParams();
  const navigate = useNavigate();

  // In real app, fetch lease by leaseId. For now we just use mock data.
  const lease = mockLeaseDetail; // pretend leaseId matches

  const isPending = lease.status === 'PENDING';
  const isActive = lease.status === 'ACTIVE';

  const primaryActionLabel = isPending ? 'Review & accept' : 'Pay rent';

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl px-4 py-8">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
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

        {/* Header card */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold text-gray-900">
                  {lease.propertyTitle}
                </h1>
                <StatusChip status={lease.status} />
              </div>
              <p className="text-sm text-gray-600">
                {lease.propertyAddress}, {lease.city}
              </p>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <MetaBlock
                  label="Lease period"
                  value={`${lease.startDate} – ${lease.endDate}`}
                />
                <MetaBlock
                  label="Rent"
                  value={`$${lease.rentPerMonth.toLocaleString()} /month`}
                />
                <MetaBlock
                  label="Security deposit"
                  value={`$${lease.deposit.toLocaleString()}`}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2 w-full md:w-44">
              <Button
                className="w-full"
                onClick={() =>
                  isPending ? console.log('Accept lease') : navigate('/payment')
                }
              >
                {primaryActionLabel}
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate('/messages')}
              >
                Contact landlord
              </Button>
            </div>
          </div>
        </div>

        {/* Main content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Overview + docs + activity */}
          <div className="lg:col-span-2 space-y-6">
            {/* Overview */}
            <section className="bg-white rounded-lg shadow-sm p-5">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">
                Lease overview
              </h2>
              <p className="text-sm text-gray-600 mb-4">
                This lease defines your rental agreement for{' '}
                <span className="font-medium text-gray-900">{lease.propertyTitle}</span>{' '}
                from <span className="font-medium">{lease.startDate}</span> to{' '}
                <span className="font-medium">{lease.endDate}</span>.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <MetaBlock
                  label="Landlord"
                  value={lease.landlordName}
                  helper={lease.landlordEmail}
                />
                <MetaBlock
                  label="Billing"
                  value="Monthly rent"
                  helper="Due on the 1st of each month"
                />
              </div>
            </section>

            {/* Documents */}
            <section className="bg-white rounded-lg shadow-sm p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-gray-900">
                  Lease documents
                </h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => console.log('Download all')}
                >
                  Download all
                </Button>
              </div>

              {lease.documents.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No documents have been uploaded yet.
                </p>
              ) : (
                <ul className="divide-y divide-gray-100">
                  {lease.documents.map((doc) => (
                    <li
                      key={doc.id}
                      className="py-3 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {doc.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          Uploaded {doc.uploadedAt}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => console.log('Download', doc.id)}
                      >
                        Download
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Activity timeline */}
            <section className="bg-white rounded-lg shadow-sm p-5">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">
                Activity
              </h2>
              {lease.activity.length === 0 ? (
                <p className="text-sm text-gray-500">No activity yet.</p>
              ) : (
                <ol className="relative border-l border-gray-200 ml-2">
                  {lease.activity.map((item) => (
                    <li key={item.id} className="mb-4 ml-4">
                      <div className="absolute w-2 h-2 bg-purple-500 rounded-full mt-1.5 -left-1" />
                      <time className="mb-1 text-xs font-medium text-gray-500">
                        {item.when}
                      </time>
                      <p className="text-sm text-gray-900">{item.text}</p>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>

          {/* Right: Payment summary + invoices */}
          <div className="lg:col-span-1 space-y-6">
            {/* Payment summary */}
            <section className="bg-white rounded-lg shadow-sm p-5">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">
                Payment summary
              </h2>
              <div className="space-y-3 text-sm">
                <MetaBlock
                  label="Rent per month"
                  value={`$${lease.rentPerMonth.toLocaleString()}`}
                />
                <MetaBlock
                  label="Security deposit"
                  value={`$${lease.deposit.toLocaleString()}`}
                />
                <MetaBlock
                  label="Total paid so far"
                  value="$5,400"
                  helper="Deposit + 2 months rent"
                />
                <MetaBlock
                  label="Next invoice"
                  value="Mar 01, 2025"
                  helper="$1,800 · March rent"
                />
              </div>
            </section>

            {/* Invoices */}
            <section className="bg-white rounded-lg shadow-sm p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-gray-900">
                  Invoices
                </h2>
                <span className="text-xs text-gray-500">
                  {lease.invoices.length} total
                </span>
              </div>
              {lease.invoices.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No invoices have been generated yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {lease.invoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="border border-gray-100 rounded-lg px-3 py-2 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-xs font-medium text-gray-900">
                          {inv.id}
                        </p>
                        <p className="text-xs text-gray-500">
                          {inv.date} · {inv.description}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <p className="text-sm font-semibold text-gray-900">
                          ${inv.amount.toLocaleString()}
                        </p>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                            invoiceStatusClasses[inv.status] ||
                            invoiceStatusClasses.DUE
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

function MetaBlock({ label, value, helper }) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-medium text-gray-900">{value}</p>
      {helper && <p className="text-xs text-gray-500">{helper}</p>}
    </div>
  );
}

function StatusChip({ status }) {
  const config = {
    ACTIVE: {
      label: 'Active',
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    },
    PENDING: {
      label: 'Pending review',
      classes: 'bg-amber-50 text-amber-700 border-amber-100',
    },
    ENDED: {
      label: 'Ended',
      classes: 'bg-slate-50 text-slate-600 border-slate-200',
    },
  }[status || 'ACTIVE'];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${config.classes}`}
    >
      <span className="h-2 w-2 rounded-full bg-current" />
      {config.label}
    </span>
  );
}

export default TenantLeaseDetail;
