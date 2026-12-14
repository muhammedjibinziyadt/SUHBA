'use client';

import EditorRouteShell from '@/components/portal/EditorRouteShell';
import IssueBuilderManager from '@/components/portal/IssueBuilderManager';

export default function EditorIssuesPage() {
    return (
        <EditorRouteShell title="Issue Management & Page Builder">
            <IssueBuilderManager />
        </EditorRouteShell>
    );
}
