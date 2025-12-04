// TenantRequestList.jsx
import React from 'react';
import Button from '../common/Button';
import { PriorityBadge, StatusPill } from './MaintenanceSharedComponents';

function TenantRequestList({ requests }) {
  return (
    <section className="space-y-3">
      {requests.map((req) => (
        <article
          key={req.id}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-5"
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900 md:text-base">
                  {req.title}
                </h2>
                <PriorityBadge priority={req.priority} />
              </div>
              <p className="text-sm text-slate-600">
                {req.description}
              </p>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                <span>
                  <span className="font-semibold">Property:</span> {req.unit}
                </span>
                <span>
                  <span className="font-semibold">Submitted:</span>{' '}
                  {req.submittedAt}
                </span>
                {req.lastUpdate && (
                  <span>
                    <span className="font-semibold">Last update:</span>{' '}
                    {req.lastUpdate}
                  </span>
                )}
                {req.resolvedAt && (
                  <span>
                    <span className="font-semibold">Resolved:</span>{' '}
                    {req.resolvedAt}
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
