import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import AppLayout from '../../components/common/AppLayout';
import Button from '../../components/common/Button';
import LeaseStatusBadge from '../../components/lease/LeaseStatusBadge';
import Meta from '../../components/lease/Meta';
import { ExternalLinkIcon, UploadIcon, TrashIcon } from '../../components/common/GeneralIcon';
import leaseService from '../../services/leaseService';
import documentService from '../../services/documentService';
import invoiceService from '../../services/invoiceService';
import propertyService from '../../services/propertyService';
import profileService from '../../services/profileService';
import { formatPrice } from '../../utils/constants';
import { getUserRoleLabel } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';

const invoiceStatusStyles = {
  PAID: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  DUE: 'bg-amber-50 text-amber-700 border-amber-100',
  FAILED: 'bg-rose-50 text-rose-700 border-rose-100',
};

function LandlordLeaseDetail() {
  const { propertyId, leaseId } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const [lease, setLease] = useState(location.state?.lease || null);
  const [property, setProperty] = useState(location.state?.property || null);
  const [loading, setLoading] = useState(!location.state?.lease);
  const [error, setError] = useState(null);
  const [accessDenied, setAccessDenied] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [invoices, setInvoices] = useState([]);
  const [loadingInvoices, setLoadingInvoices] = useState(false);
  const [activating, setActivating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ show: false, doc: null });
  const [deleting, setDeleting] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const toast = useToast();
  const primaryRole = getUserRoleLabel(user);
  const isManager = primaryRole === 'Property Manager';
  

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

  // Load lease invoices
  const loadInvoices = async (leaseIdToLoad) => {
    try {
      setLoadingInvoices(true);
      const data = await invoiceService.getInvoicesByLease(leaseIdToLoad);
      setInvoices(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load invoices', err);
      setInvoices([]);
    } finally {
      setLoadingInvoices(false);
    }
  };

  // Verify access to this lease's property
  useEffect(() => {
    const verifyAccess = async () => {
      if (!user || !propertyId) return;
      
      try {
        // Fetch property to check ownership
        const propertyData = await propertyService.getPropertyById(propertyId);
        
        if (!propertyData) {
          setError('Property not found.');
          return;
        }

        // Get current user's profile
        const currentUserProfile = await profileService.searchUserByEmail(user.email);
        const currentUserId = currentUserProfile?.userId;

        // Check if user is owner or manager
        const isOwner = propertyData.landlordID === currentUserId;
        const isPropertyManagerOfThis = isManager && propertyData.managerId === currentUserId;

        if (!isOwner && !isPropertyManagerOfThis) {
          setAccessDenied(true);
          toast.error('Access denied. You do not own or manage this property.');
          navigate(-1);
          return;
        }

        // Store property if not already set
        if (!property) {
          setProperty(propertyData);
        }
      } catch (err) {
        console.error('Failed to verify access:', err);
      }
    };

    verifyAccess();
  }, [user, propertyId, isManager, property, navigate, toast]);

  useEffect(() => {
    const loadLease = async () => {
      if (accessDenied) return;
      
      if (lease) {
        const id = lease.id || lease.leaseId || leaseId;
        loadDocuments(id);
        loadInvoices(id);
        return;
      }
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
        if (match) {
          const matchId = match.id || match.leaseId || leaseId;
          loadDocuments(matchId);
          loadInvoices(matchId);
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

  // Handle activate lease
  const handleActivateLease = async () => {
    try {
      setActivating(true);
      await leaseService.activateLease(lease.id || lease.leaseId);
      setLease((prev) => ({ ...prev, status: 'ACTIVE' }));
      toast.success('Lease activated successfully!');
    } catch (err) {
      console.error('Failed to activate lease', err);
      toast.error('Failed to activate lease. Please try again.');
    } finally {
      setActivating(false);
    }
  };

  // Handle document upload
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      setUploading(true);
      await documentService.uploadDocument(file, 'LEASE', lease.id || lease.leaseId);
      toast.success('Document uploaded successfully!');
      loadDocuments(lease.id || lease.leaseId || leaseId);
    } catch (err) {
      console.error('Failed to upload document', err);
      toast.error('Failed to upload document. Please try again.');
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Handle document delete
  const handleDeleteClick = (doc) => {
    setDeleteConfirm({ show: true, doc });
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirm.doc) return;
    
    try {
      setDeleting(true);
      await documentService.deleteDocument(deleteConfirm.doc.id);
      toast.success('Document deleted successfully!');
      setDocuments((prev) => prev.filter((d) => d.id !== deleteConfirm.doc.id));
    } catch (err) {
      console.error('Failed to delete document', err);
      toast.error('Failed to delete document. Please try again.');
    } finally {
      setDeleting(false);
      setDeleteConfirm({ show: false, doc: null });
    }
  };

  const handleCancelDelete = () => {
    setDeleteConfirm({ show: false, doc: null });
  };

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

  const tenantEmail = lease.tenantProfile?.email || null;

  const handleMessageTenant = () => {
    if (!tenantEmail) return;
    navigate('/message', { state: { targetEmail: tenantEmail } });
  };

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
                <LeaseStatusBadge status={lease.status} className="shadow-sm" />
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">
                {property?.title || lease.property?.title || lease.propertyTitle || 'Property'} · {property?.address || lease.property?.address || lease.propertyAddress || ''}{property?.city ? `, ${property.city}` : lease.city ? `, ${lease.city}` : ''}
              </p>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <Meta label="Lease period" value={`${lease.startDate || 'N/A'} – ${lease.endDate || 'N/A'}`} />
                <Meta
                  label="Rent per month"
                  value={property?.price ? formatPrice(property.price) : '—'}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2 w-full md:w-48">
              {/* Activate Lease button - only show for PENDING leases */}
              {(lease.status === 'INACTIVE') && (
                <Button
                  className="w-full !py-2 rounded-full text-sm"
                  variant="primary"
                  onClick={handleActivateLease}
                  disabled={activating}
                >
                  {activating ? 'Activating...' : 'Activate Lease'}
                </Button>
              )}
              <Button
                className="w-full !py-2 rounded-full text-sm"
                variant="outline"
                onClick={handleMessageTenant}
                disabled={!tenantEmail}
              >
                Message tenant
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
                {/* Avatar with fallback to initials if no image */}
                <div className="h-10 w-10 rounded-full bg-primary-500 flex items-center justify-center text-sm font-medium text-white overflow-hidden">
                  {lease.tenantProfile?.avatarUrl ? (
                    <img
                      src={lease.tenantProfile.avatarUrl}
                      alt={lease.tenantProfile?.fullName || lease.tenantProfile?.email || 'Tenant'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (lease.tenantProfile?.fullName?.charAt(0) || lease.tenantProfile?.email?.charAt(0) || 'T').toUpperCase()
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
                  Lease Documents
                </h2>
                {/* Upload button */}
                <button
                  type="button"
                  onClick={handleUploadClick}
                  disabled={uploading}
                  className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 hover:bg-primary-50 px-2.5 py-1.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Upload document"
                >
                  <UploadIcon className="h-4 w-4" />
                  <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
              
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
                          {/* Delete button */}
                          <button
                            type="button"
                            className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            onClick={() => handleDeleteClick(doc)}
                            aria-label="Delete document"
                          >
                            <TrashIcon className="h-5 w-5" />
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

          {/* Right: payments */}
          <div className="lg:col-span-1 space-y-6">
            <section className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-900">
                  Payment history
                </h2>
                <span className="text-xs text-gray-500">{invoices.length} total</span>
              </div>
              {loadingInvoices ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"></div>
                </div>
              ) : invoices.length === 0 ? (
                <p className="text-sm text-gray-500 leading-relaxed">No invoices yet.</p>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {invoices.map((inv) => {
                    const dueDate = inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('en-GB') : '';
                    return (
                      <div
                        key={inv.id}
                        className={`border rounded-xl px-4 py-3 flex items-center justify-between ${
                          inv.status === 'OVERDUE' ? 'border-rose-200 bg-rose-50' : 'border-gray-100'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold text-gray-900 leading-relaxed">
                            {inv.description || 'Monthly Rent'}
                          </p>
                          <p className="text-xs text-gray-500 leading-relaxed">Due: {dueDate}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-gray-900 leading-relaxed">
                            {formatPrice(inv.amount)}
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
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/50 transition-opacity"
            onClick={handleCancelDelete}
          />
          {/* Modal */}
          <div className="relative bg-white rounded-2xl shadow-xl max-w-sm w-full mx-4 p-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="text-center">
              {/* Warning Icon */}
              <div className="mx-auto w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center mb-4">
                <TrashIcon className="h-6 w-6 text-rose-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Delete Document?
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete{' '}
                <span className="font-medium text-gray-700">
                  {deleteConfirm.doc?.name || deleteConfirm.doc?.fileName || 'this document'}
                </span>
                ? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleCancelDelete}
                  disabled={deleting}
                  className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                  className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {deleting ? (
                    <>
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Deleting...
                    </>
                  ) : (
                    'Delete'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

export default LandlordLeaseDetail;
