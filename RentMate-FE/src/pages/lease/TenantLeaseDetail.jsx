import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import AppLayout from '../../components/common/AppLayout';
import Button from '../../components/common/Button';
import LeaseStatusBadge from '../../components/lease/LeaseStatusBadge';
import MetaBlock from '../../components/lease/MetaBlock';
import { ExternalLinkIcon } from '../../components/common/GeneralIcon';
import profileService from '../../services/profileService';
import invoiceService from '../../services/invoiceService';
import documentService from '../../services/documentService';
import { formatCurrency } from '../../components/payment/paymentUtils';

const invoiceStatusClasses = {
  PAID: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  UNPAID: 'bg-amber-50 text-amber-700 border-amber-100',
  DUE: 'bg-amber-50 text-amber-700 border-amber-100',
  OVERDUE: 'bg-rose-50 text-rose-700 border-rose-100',
  FAILED: 'bg-rose-50 text-rose-700 border-rose-100',
};

function TenantLeaseDetail() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [landlord, setLandlord] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [loadingInvoices, setLoadingInvoices] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const lease = location.state?.lease || null;

  // Load lease documents
  const loadDocuments = async (leaseIdToLoad) => {
    try {
      setLoadingDocs(true);
      const docs = await documentService.getLeaseDocuments(leaseIdToLoad);
      setDocuments(docs);
    } catch (err) {
      console.error('Failed to load documents', err);
    } finally {
      setLoadingDocs(false);
    }
  };

  // Fetch documents on mount
  useEffect(() => {
    if (!lease) return;
    const leaseId = lease.id || lease.leaseId;
    if (leaseId) {
      loadDocuments(leaseId);
    }
  }, [lease]);

  // Fetch landlord info
  useEffect(() => {
    if (!lease) return;
    const landlordId = lease.landlordID || lease.landlordId;
    if (!landlordId) return;
    const fetchLandlordInfo = async () => {
      try {
        const respond = await profileService.getPublicProfile(landlordId);
        setLandlord(respond || null);
      } catch (err) {
        console.error('Failed to load landlord profile', err);
        toast.error('Failed to load landlord information.');
        setLandlord(null);
      }
    };
    fetchLandlordInfo();
  }, [lease, toast]);

  // Fetch invoices for this lease
  useEffect(() => {
    if (!lease) return;
    const leaseId = lease.id || lease.leaseId;
    if (!leaseId) return;
    
    const fetchInvoices = async () => {
      setLoadingInvoices(true);
      try {
        const data = await invoiceService.getInvoicesByLease(leaseId);
        setInvoices(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Failed to load invoices:', err);
        // Don't show error toast - invoices might not exist yet
        setInvoices([]);
      } finally {
        setLoadingInvoices(false);
      }
    };
    fetchInvoices();
  }, [lease]);

  if (!lease) {
    return (
      <AppLayout>
        <div className="mx-auto max-w-4xl px-4 py-8 space-y-4">
          <p className="text-sm text-gray-600">Lease details not available. Please reopen from your leases list.</p>
          <Button variant="outline" onClick={() => navigate('/my-leases')}>
            Back to leases
          </Button>
        </div>
      </AppLayout>
    );
  }


  const property = lease.property || {};
  const rentPerMonth = property.price || lease.rentPerMonth;
  const targetLandlordEmail = landlord?.email ||  null;

  const handleContactLandlord = () => {
    if (!targetLandlordEmail) return;
    navigate('/message', { state: { targetEmail: targetLandlordEmail } });
  };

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
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold text-gray-900">
                  {property.title || lease.propertyTitle || 'Lease detail'}
                </h1>
                <LeaseStatusBadge status={lease.status} />
              </div>
              <p className="text-sm text-gray-600">
                {property.address || lease.propertyAddress || 'Address unavailable'}
                {property.city || lease.city ? `, ${property.city || lease.city}` : ''}
              </p>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <MetaBlock
                  label="Lease period"
                  value={`${lease.startDate || 'N/A'} – ${lease.endDate || 'N/A'}`}
                />
                <MetaBlock
                  label="Rent"
                  value={rentPerMonth ? `$${Number(rentPerMonth).toLocaleString()} /month` : '—'}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2 w-full md:w-44">
              <Button className="w-full !py-2 rounded-full text-sm" onClick={() => navigate('/payment')}>
                Pay now
              </Button>
              <Button
                variant="outline"
                className="w-full !py-2 rounded-full text-sm"
                onClick={handleContactLandlord}
                disabled={!targetLandlordEmail}
              >
                Contact landlord
              </Button>
            </div>
          </div>
        </div>

        {/* Main content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: landlord + document */}
          <div className="lg:col-span-2 space-y-6">
            {/* Landlord info */}
            <section className="bg-white rounded-2xl shadow-sm p-5">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">Landlord</h2>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary-500 flex items-center justify-center text-sm font-medium text-white overflow-hidden">
                  {landlord?.avatarUrl ? (
                    <img
                      src={landlord.avatarUrl}
                      alt={landlord.fullName || landlord.email}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (landlord?.fullName || lease.landlordName || lease.landlordEmail || 'L')
                      .charAt(0)
                      .toUpperCase()
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-gray-900 leading-relaxed">
                    {landlord?.fullName || lease.landlordName || 'Landlord'}
                  </p>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {landlord?.email || lease.landlordEmail || '—'}
                  </p>
                </div>
              </div>
            </section>

            {/* Lease Documents */}
            <section className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
              <h2 className="text-sm font-semibold text-gray-900">
                Lease Documents
              </h2>
              
              {loadingDocs ? (
                <p className="text-sm text-gray-500">Loading documents...</p>
              ) : documents.length > 0 ? (
                <ul className="divide-y divide-gray-100">
                  {documents.map((doc) => {
                    // Extract file name from URL or use name field
                    const fileName = doc.name || doc.fileName || (doc.url ? doc.url.split('/').pop()?.split('?')[0] : 'Document');
                    
                    return (
                      <li key={doc.id} className="py-3 flex items-center justify-between group">
                        <div className="flex-1 min-w-0 pr-4">
                          {/* File name - distinctive styling */}
                          <p className="text-sm font-medium text-gray-900 truncate" title={fileName}>
                            {fileName}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          {/* Open in new tab button */}
                          <button
                            type="button"
                            className="p-1.5 text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-colors"
                            onClick={() => window.open(doc.url || doc.fileUrl, '_blank', 'noopener')}
                            aria-label="Open document in new tab"
                          >
                            <ExternalLinkIcon className="h-5 w-5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-sm text-gray-500">No documents uploaded for this lease.</p>
              )}
            </section>
          </div>

          {/* Right: invoices */}
          <div className="lg:col-span-1 space-y-6">
            <section className="bg-white rounded-2xl shadow-sm p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-gray-900">Invoices</h2>
                <span className="text-xs text-gray-500">{invoices.length} total</span>
              </div>
              {loadingInvoices ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"></div>
                </div>
              ) : invoices.length === 0 ? (
                <p className="text-sm text-gray-500">No invoices yet.</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {invoices.map((inv) => {
                    const dueDate = inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('en-GB') : '';
                    return (
                      <div
                        key={inv.id}
                        className={`border rounded-lg px-3 py-2 flex items-center justify-between ${
                          inv.status === 'OVERDUE' ? 'border-rose-200 bg-rose-50' : 'border-gray-100'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-medium text-gray-900">
                            {inv.description || 'Monthly Rent'}
                          </p>
                          <p className="text-xs text-gray-500">
                            Due: {dueDate}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <p className="text-sm font-semibold text-gray-900">
                            {formatCurrency(inv.amount)}
                          </p>
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                              invoiceStatusClasses[inv.status] || invoiceStatusClasses.UNPAID
                            }`}
                          >
                            {inv.status}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default TenantLeaseDetail;
