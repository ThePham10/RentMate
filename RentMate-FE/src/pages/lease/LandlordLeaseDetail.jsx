import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import AppLayout from '../../components/common/AppLayout';
import Button from '../../components/common/Button';
import leaseService from '../../services/leaseService';

const invoiceStatusStyles = {
  PAID: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  DUE: 'bg-amber-50 text-amber-700 border-amber-100',
  FAILED: 'bg-rose-50 text-rose-700 border-rose-100',
};

const leaseStatusStyles = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  INACTIVE: 'bg-amber-50 text-amber-700 border-amber-100',
  ENDED: 'bg-slate-50 text-slate-600 border-slate-200',
};

function LandlordLeaseDetail() {
  const { propertyId, leaseId } = useParams();
  const location = useLocation();
  const [lease, setLease] = useState(location.state?.lease || null);
  const [property, setProperty] = useState(location.state?.property || null);
  const [loading, setLoading] = useState(!location.state?.lease);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadLease = async () => {
      if (lease) return;
      try {
        setLoading(true);
        const leases = await leaseService.getPropertyLeases(propertyId);
        const match = Array.isArray(leases)
          ? leases.find((item) => String(item.id || item.leaseId) === String(leaseId))
          : null;
        setLease(match || null);
        if (match?.property && !property) {
          setProperty(match.property);
        }
        if (!match) setError('Lease not found.');
      } catch (err) {
        console.error('Failed to load lease detail', err);
        setError('Unable to load lease details.');
      } finally {
        setLoading(false);
      }
    };

    loadLease();
    console.log(lease);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaseId, propertyId]);

  if (loading) {
    return (
      <AppLayout>
        <div className="mx-auto max-w-5xl px-4 py-8">Loading lease…</div>
      </AppLayout>
    );
  }

  if (error || !lease) {
    return (
      <AppLayout>
        <div className="mx-auto max-w-5xl px-4 py-8 text-rose-600">{error || 'Lease not found.'}</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl px-4 py-8">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 gap-2 text-sm"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm p-7 mb-8 space-y-4">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-900 leading-snug">
                  Lease with {lease.tenantProfile?.fullName || lease.tenantName || 'Tenant'}
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium shadow-sm ${
                    leaseStatusStyles[lease.status] || leaseStatusStyles.ACTIVE
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-current" />
                  {lease.status}
                </span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">
                {property?.title || lease.property?.title || lease.propertyTitle || 'Property'} · {property?.address || lease.property?.address || lease.propertyAddress || ''}{property?.city ? `, ${property.city}` : lease.city ? `, ${lease.city}` : ''}
              </p>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <Meta label="Lease period" value={`${lease.startDate || 'N/A'} – ${lease.endDate || 'N/A'}`} />
                <Meta
                  label="Rent per month"
                  value={property?.price ? `$${Number(property.price).toLocaleString()}`  : '—'}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2 w-full md:w-48">
              <Button
                className="w-full !py-2 rounded-full text-sm"
                variant="outline"
                onClick={() => navigate(`/messages`)}
              >
                Message tenant
              </Button>
              <Button
                className="w-full !py-2 rounded-full text-sm"
                variant="secondary"
                onClick={() => console.log('End lease')}
              >
                End lease
              </Button>
            </div>
          </div>
        </div>

        {/* Main content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {/* Left: tenant info + document */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tenant info */}
            <section className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
              <h2 className="text-sm font-semibold text-gray-900">
                Tenant information
              </h2>
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-primary-500 flex items-center justify-center text-sm font-medium text-white overflow-hidden">
                  {lease.tenantProfile.avatarUrl ? (
                    <img
                      src={lease.tenantProfile.avatarUrl}
                      alt={lease.tenantProfile.fullName || lease.tenantProfile.email}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (lease.tenantProfile.fullName ? lease.tenantProfile.fullName.charAt(0) : lease.tenantProfile.email.charAt(0)).toUpperCase()
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-gray-900 leading-relaxed">
                    {lease.tenantProfile?.fullName || lease.tenantName || 'Tenant'}
                  </p>
                  <p className="text-xs text-gray-500 leading-relaxed">{lease.tenantProfile?.email || lease.tenantEmail || '—'}</p>
                </div>
              </div>
            </section>

            {/* Lease document */}
            <section className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-900">
                  Lease document
                </h2>
                {lease.documentURL && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full !py-2 text-xs"
                    onClick={() => window.open(lease.documentURL, '_blank', 'noopener')}
                  >
                    Open in new tab
                  </Button>
                )}
              </div>
              {lease.documentUrl ? (
                <div className="border border-gray-200 rounded-xl overflow-hidden h-[520px]">
                  <iframe
                    title="Lease document"
                    src={lease.documentUrl}
                    className="w-full h-full"
                  />
                </div>
              ) : (
                <p className="text-sm text-gray-500">No document uploaded for this lease.</p>
              )}
            </section>
          </div>

          {/* Right: payments */}
          <div className="lg:col-span-1 space-y-6">
            <section className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
              <h2 className="text-sm font-semibold text-gray-900">
                Payment history
              </h2>
              {!lease.invoices || lease.invoices.length === 0 ? (
                <p className="text-sm text-gray-500 leading-relaxed">No invoices yet.</p>
              ) : (
                <div className="space-y-3">
                  {lease.invoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="border border-gray-100 rounded-xl px-4 py-3 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-xs font-semibold text-gray-900 leading-relaxed">
                          {inv.date}
                        </p>
                        <p className="text-xs text-gray-500 leading-relaxed">{inv.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900 leading-relaxed">
                          ${inv.amount.toLocaleString()}
                        </p>
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium shadow-sm ${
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
