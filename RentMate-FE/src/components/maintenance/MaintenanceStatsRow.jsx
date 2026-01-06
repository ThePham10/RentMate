// MaintenanceStatsRow.jsx
import React from 'react';
import { StatsCard } from './MaintenanceSharedComponents';
import {
  ClipboardIcon,
  ClockIcon,
  PendingIcon,
  CheckCircleIcon,
} from '../common/GeneralIcon';

function MaintenanceStatsRow({ stats, isLandlord }) {
  return (
    <div className="grid gap-4 md:grid-cols-4">
      <StatsCard
        label="Total Requests"
        value={stats.total}
        helper={isLandlord ? 'All requests' : 'All time'}
        icon={ClipboardIcon}
      />
      <StatsCard
        label="In Progress"
        value={stats.inProgress}
        helper="Being worked on"
        icon={ClockIcon}
      />
      <StatsCard
        label="Pending"
        value={stats.pending}
        helper={isLandlord ? 'Needs attention' : 'Awaiting review'}
        icon={PendingIcon}
      />
      <StatsCard
        label="Resolved"
        value={stats.resolved}
        helper={isLandlord ? 'Completed' : 'Completed'}
        icon={CheckCircleIcon}
      />
    </div>
  );
}

export default MaintenanceStatsRow;
