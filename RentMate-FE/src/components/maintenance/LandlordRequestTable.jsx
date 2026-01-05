// LandlordRequestTable.jsx
import React, { useState } from 'react';
import { StatusPill, PriorityBadge } from './MaintenanceSharedComponents';
import MaintenanceDetailModal from './MaintenanceDetailModal';
import { EyeIcon, CheckIcon } from '../common/GeneralIcon';

function LandlordRequestTable({ requests, onCompleteRequest }) {
  const [selectedRequest, setSelectedRequest] = useState(null);

  if (requests.length === 0) {
    return (
      <section className="card border border-slate-200 bg-white p-8 shadow-sm text-center">
        <p className="text-slate-500">No maintenance requests found.</p>
      </section>
    );
  }

  return (
    <>
      <section className="card border border-slate-200 bg-white p-4 shadow-sm md:p-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Maintenance Requests
            </h2>
            <p className="text-xs text-slate-500">
              Manage and assign maintenance tasks
            </p>
          </div>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-medium uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-4 text-left">Title</th>
                <th className="py-2 pr-4 text-left">Property</th>
                <th className="py-2 pr-4 text-left">Status</th>
                <th className="py-2 pl-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 pr-4">
                    <div className="font-medium text-slate-900 max-w-[180px] truncate" title={req.title}>
                      {req.title || 'Untitled Request'}
                    </div>
                    <div className="text-xs text-slate-500 max-w-[180px] truncate" title={req.description}>
                      {req.description}
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-slate-700">
                    <span className="max-w-[150px] truncate block" title={req?.propertyTitle}>
                      {req?.propertyTitle}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <StatusPill status={req.status} />
                  </td>
                  <td className="py-3 pl-4">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        type="button"
                        onClick={() => setSelectedRequest(req)}
                        className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <EyeIcon className="h-5 w-5" />
                      </button>
                      {req.status !== 'resolved' && req.status !== 'done' && (
                        <button
                          type="button"
                          onClick={() => onCompleteRequest?.(req.id)}
                          className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          title="Mark as Complete"
                        >
                          <CheckIcon className="h-5 w-5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Detail Modal */}
      <MaintenanceDetailModal
        request={selectedRequest}
        isOpen={!!selectedRequest}
        onClose={() => setSelectedRequest(null)}
        isLandlord={true}
        onComplete={onCompleteRequest}
      />
    </>
  );
}

export default LandlordRequestTable;
