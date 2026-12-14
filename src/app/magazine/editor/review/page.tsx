'use client';

import EditorRouteShell from '@/components/portal/EditorRouteShell';
import EditorialQueueManager from '@/components/portal/EditorialQueueManager';

export default function EditorReviewPage() {
    return (
        <EditorRouteShell title="Editorial Peer Review Desk">
            <EditorialQueueManager mode="editorial" defaultFilter="all" />
        </EditorRouteShell>
    );
}
