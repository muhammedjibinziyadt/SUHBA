'use client';

import EditorRouteShell from '@/components/portal/EditorRouteShell';
import EditorialQueueManager from '@/components/portal/EditorialQueueManager';

export default function EditorSubmissionsPage() {
    return (
        <EditorRouteShell title="All Incoming Submissions">
            <EditorialQueueManager mode="editorial" defaultFilter="submitted" />
        </EditorRouteShell>
    );
}
