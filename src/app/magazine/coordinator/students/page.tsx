'use client';

import CoordinatorRouteShell from '@/components/portal/CoordinatorRouteShell';
import UserManager from '@/components/portal/UserManager';

export default function CoordinatorStudentsPage() {
    return (
        <CoordinatorRouteShell title="Dars Student Management">
            <UserManager mode="coordinator" />
        </CoordinatorRouteShell>
    );
}
