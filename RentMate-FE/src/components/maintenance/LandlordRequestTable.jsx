// LandlordRequestTable.jsx
import React, { useState } from 'react';
import { StatusPill } from './MaintenanceSharedComponents';
import Button from '../common/Button';
import MaintenanceDetailModal from './MaintenanceDetailModal';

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
                <th className="py-2 pr-4 text-left">Request</th>
                <th className="py-2 pr-4 text-left">Description</th>
                <th className="py-2 pr-4 text-left">Status</th>
                <th className="py-2 pr-4 text-left">Images</th>
                <th className="py-2 pl-4 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.map((req) => (
                <tr key={req.id}>
                  <td className="whitespace-nowrap py-3 pr-4 font-medium text-slate-900">
                    {req.title}
                  </td>
                  <td className="py-3 pr-4 text-slate-700 max-w-xs truncate">
                    {req.description}
                  </td>
                  <td className="py-3 pr-4">
                    <StatusPill status={req.status} />
                  </td>
                  <td className="py-3 pr-4 text-slate-700">
                    {req.imageUrls?.length || 0} image(s)
                  </td>
                  <td className="py-3 pl-4">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedRequest(req)}
                      >
                        View Details
                      </Button>
                      {req.status !== 'resolved' && req.status !== 'done' && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => onCompleteRequest?.(req.id)}
                        >
                          Complete
                        </Button>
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
