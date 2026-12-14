'use client';

import EditorRouteShell from '@/components/portal/EditorRouteShell';
import EditorialQueueManager from '@/components/portal/EditorialQueueManager';

export default function EditorApprovedPage() {
    return (
        <EditorRouteShell title="Approved Articles Ready for Issues">
            <EditorialQueueManager mode="editorial" defaultFilter="approved" />
        </EditorRouteShell>
    );
}
