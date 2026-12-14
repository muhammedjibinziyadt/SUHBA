'use client';

import EditorRouteShell from '@/components/portal/EditorRouteShell';
import AnalyticsPanel from '@/components/portal/AnalyticsPanel';

export default function EditorDashboardPage() {
    return (
        <EditorRouteShell title="Editorial Overview">
            <AnalyticsPanel />
        </EditorRouteShell>
    );
}
