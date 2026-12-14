'use client';

import CoordinatorRouteShell from '@/components/portal/CoordinatorRouteShell';
import NotificationsPanel from '@/components/portal/NotificationsPanel';

export default function CoordinatorNotificationsPage() {
    return (
        <CoordinatorRouteShell title="Coordinator Notifications">
            <NotificationsPanel />
        </CoordinatorRouteShell>
    );
}
