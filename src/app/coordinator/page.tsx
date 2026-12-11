'use client';

import { useEffect, useState } from 'react';
import { Bell, Building2, FileCheck, Users } from 'lucide-react';
import PortalShell from '@/components/portal/PortalShell';
import EditorialQueueManager from '@/components/portal/EditorialQueueManager';
import UserManager from '@/components/portal/UserManager';
import DarsManager from '@/components/portal/DarsManager';
import NotificationsPanel from '@/components/portal/NotificationsPanel';

export default function CoordinatorPortalPage() {
    const [activeTab, setActiveTab] = useState('review');
    const [sessionInfo, setSessionInfo] = useState<{ name: string; darsId?: string }>({
        name: 'Dars Coordinator',
    });

    useEffect(() => {
        fetch('/api/auth/me')
            .then((r) => r.json())
            .then((json) => {
                if (json.success && json.data) {
                    setSessionInfo({
                        name: json.data.name || 'Dars Coordinator',
                        darsId: json.data.darsId || '',
                    });
                }
            })
            .catch(() => {});
    }, []);

    return (
        <PortalShell
            title="SUHBA Coordinator Portal"
            subtitle={sessionInfo.name}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            tabs={[
                { id: 'review', label: 'Dars Review Queue', icon: FileCheck },
                { id: 'students', label: 'Students', icon: Users },
                { id: 'dars', label: 'My Dars', icon: Building2 },
                { id: 'notifications', label: 'Notifications', icon: Bell },
            ]}
        >
            {activeTab === 'review' && <EditorialQueueManager mode="coordinator" />}
            {activeTab === 'students' && <UserManager mode="coordinator" />}
            {activeTab === 'dars' && <DarsManager mode="coordinator" ownDarsId={sessionInfo.darsId} />}
            {activeTab === 'notifications' && <NotificationsPanel />}
        </PortalShell>
    );
}
