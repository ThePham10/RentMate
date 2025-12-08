// LandlordRequestTable.jsx
import React from 'react';
import { PriorityBadge, StatusPill } from './MaintenanceSharedComponents';

function LandlordRequestTable({ requests }) {
  return (
    <section className="card border border-slate-200 bg-white p-4 shadow-sm md:p-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="text-sm font-semibold text-slate-900">
          Maintenance Requests
        </h2>
        <p className="text-xs text-slate-500">
          Manage and assign maintenance tasks
        </p>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs font-medium uppercase tracking-wide text-slate-500">
              <th className="py-2 pr-4 text-left">Request</th>
              <th className="py-2 pr-4 text-left">Tenant</th>
              <th className="py-2 pr-4 text-left">Property</th>
              <th className="py-2 pr-4 text-left">Priority</th>
              <th className="py-2 pr-4 text-left">Submitted</th>
              <th className="py-2 pl-4 text-left">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {requests.map((req) => (
              <tr key={req.id}>
                <td className="whitespace-nowrap py-3 pr-4 font-medium text-slate-900">
                  {req.title}
                </td>
                <td className="py-3 pr-4 text-slate-700">
                  {req.tenantName}
                </td>
                <td className="py-3 pr-4 text-slate-700">
                  {req.property}
                </td>
                <td className="py-3 pr-4">
                  <PriorityBadge priority={req.priority} />
                </td>
                <td className="py-3 pr-4 text-slate-700">
                  {req.submittedRelative}
                </td>
                <td className="py-3 pl-4">
                  <StatusPill status={req.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default LandlordRequestTable;
