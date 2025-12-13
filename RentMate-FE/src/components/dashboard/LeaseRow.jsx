/**
 * LeaseRow - Row displaying a recent lease with tenant info and status.
 */
function LeaseRow({ lease, onView }) {
  const tenant = lease.tenantProfile;
  const statusStyles = {
    ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    ENDED: 'bg-gray-100 text-gray-600 border-gray-200',
  };
  const statusClass = statusStyles[lease.status] || statusStyles.PENDING;

  return (
    <div
      className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 px-2 -mx-2 rounded-lg cursor-pointer transition-colors"
      onClick={onView}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onView()}
    >
      <div className="flex items-center gap-3 min-w-0">
        {/* Tenant avatar */}
        <div className="w-9 h-9 rounded-full bg-purple-100 flex items-center justify-center text-sm font-semibold text-purple-700 flex-shrink-0 overflow-hidden">
          {tenant?.avatarUrl ? (
            <img src={tenant.avatarUrl} alt={tenant.fullName || 'Tenant'} className="w-full h-full object-cover" />
          ) : (
            (tenant?.fullName?.charAt(0) || tenant?.email?.charAt(0) || 'T').toUpperCase()
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">
            {tenant?.fullName || tenant?.email || 'Tenant'}
          </p>
          <p className="text-xs text-gray-500 truncate">
            {lease.startDate} – {lease.endDate}
          </p>
        </div>
      </div>
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusClass}`}>
        {lease.status || 'Pending'}
      </span>
    </div>
  );
}

export default LeaseRow;
