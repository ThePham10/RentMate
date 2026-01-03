// TenantRequestList.jsx
import React from 'react';
import Button from '../common/Button';
import { StatusPill } from './MaintenanceSharedComponents';

function TenantRequestList({ requests }) {
  if (requests.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm text-center">
        <p className="text-slate-500">No maintenance requests found. Click "New Request" to submit one.</p>
      </section>
    );
  }

  return (
    <section className="space-y-3">
      {requests.map((req) => (
        <article
          key={req.id}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-5"
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div className="space-y-1 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900 md:text-base">
                  {req.title}
                </h2>
              </div>
              <p className="text-sm text-slate-600 line-clamp-2">
                {req.description}
              </p>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                {req.imageUrls?.length > 0 && (
                  <span>
                    <span className="font-semibold">Images:</span> {req.imageUrls.length}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col items-stretch gap-2 md:items-end">
              <StatusPill status={req.status} />
              <Button variant="outline" size="sm">
                View Details
              </Button>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}

export default TenantRequestList;
