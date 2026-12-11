'use client';

import { useEffect, useState } from 'react';
import { Bell, FileText } from 'lucide-react';
import PortalShell from '@/components/portal/PortalShell';
import ArticleComposer from '@/components/portal/ArticleComposer';
import NotificationsPanel from '@/components/portal/NotificationsPanel';

export default function StudentPortalPage() {
    const [activeTab, setActiveTab] = useState('submissions');
    const [userName, setUserName] = useState('Student Writer');

    useEffect(() => {
        fetch('/api/auth/me')
            .then((r) => r.json())
            .then((json) => {
                if (json.success && json.data?.name) setUserName(json.data.name);
            })
            .catch(() => {});
    }, []);

    return (
        <PortalShell
            title="SUHBA Student Portal"
            subtitle={userName}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            tabs={[
                { id: 'submissions', label: 'Articles & Drafts', icon: FileText },
                { id: 'notifications', label: 'Notifications', icon: Bell },
            ]}
        >
            {activeTab === 'submissions' && <ArticleComposer scope="mine" />}
            {activeTab === 'notifications' && <NotificationsPanel />}
        </PortalShell>
    );
}
