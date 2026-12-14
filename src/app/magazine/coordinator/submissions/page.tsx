'use client';

import CoordinatorRouteShell from '@/components/portal/CoordinatorRouteShell';
import EditorialQueueManager from '@/components/portal/EditorialQueueManager';

export default function CoordinatorSubmissionsPage() {
    return (
        <CoordinatorRouteShell title="Dars Article Submissions & Review">
            <EditorialQueueManager mode="coordinator" />
        </CoordinatorRouteShell>
    );
}
