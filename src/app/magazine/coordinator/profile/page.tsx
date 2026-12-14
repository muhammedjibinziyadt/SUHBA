'use client';

import { useEffect, useState } from 'react';
import CoordinatorRouteShell from '@/components/portal/CoordinatorRouteShell';
import DarsManager from '@/components/portal/DarsManager';

export default function CoordinatorProfilePage() {
    const [ownDarsId, setOwnDarsId] = useState('');

    useEffect(() => {
        fetch('/api/auth/me')
            .then((r) => r.json())
            .then((json) => {
                if (json.success && json.data?.darsId) setOwnDarsId(json.data.darsId);
            })
            .catch(() => {});
    }, []);

    return (
        <CoordinatorRouteShell title="My Dars Profile">
            <DarsManager mode="coordinator" ownDarsId={ownDarsId} />
        </CoordinatorRouteShell>
    );
}
