'use client';

import EditorRouteShell from '@/components/portal/EditorRouteShell';
import PublishingCalendarPanel from '@/components/portal/PublishingCalendarPanel';

export default function EditorCalendarPage() {
    return (
        <EditorRouteShell title="Publishing Calendar">
            <PublishingCalendarPanel />
        </EditorRouteShell>
    );
}
