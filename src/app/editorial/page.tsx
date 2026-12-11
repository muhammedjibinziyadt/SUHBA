'use client';

import { useEffect, useState } from 'react';
import { BarChart3, Bell, BookOpen, FileCheck, PenTool } from 'lucide-react';
import PortalShell from '@/components/portal/PortalShell';
import EditorialQueueManager from '@/components/portal/EditorialQueueManager';
import IssueBuilderManager from '@/components/portal/IssueBuilderManager';
import ArticleComposer from '@/components/portal/ArticleComposer';
import AnalyticsPanel from '@/components/portal/AnalyticsPanel';
import NotificationsPanel from '@/components/portal/NotificationsPanel';

export default function EditorialDashboardPage() {
    const [activeTab, setActiveTab] = useState('queue');
    const [editorName, setEditorName] = useState('Editorial Board');

    useEffect(() => {
        fetch('/api/auth/me')
            .then((r) => r.json())
            .then((json) => {
                if (json.success && json.data?.name) setEditorName(json.data.name);
            })
            .catch(() => {});
    }, []);

    return (
        <PortalShell
            title="SUHBA Editorial"
            subtitle={editorName}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            tabs={[
                { id: 'queue', label: 'Review Queue', icon: FileCheck },
                { id: 'issues', label: 'Issue Builder', icon: BookOpen },
                { id: 'compose', label: 'Publish Direct', icon: PenTool },
                { id: 'analytics', label: 'Analytics', icon: BarChart3 },
                { id: 'notifications', label: 'Notifications', icon: Bell },
            ]}
        >
            {activeTab === 'queue' && <EditorialQueueManager mode="editorial" />}
            {activeTab === 'issues' && <IssueBuilderManager />}
            {activeTab === 'compose' && <ArticleComposer scope="editorial" />}
            {activeTab === 'analytics' && <AnalyticsPanel />}
            {activeTab === 'notifications' && <NotificationsPanel />}
        </PortalShell>
    );
}
