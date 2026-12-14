'use client';

import CoordinatorRouteShell from '@/components/portal/CoordinatorRouteShell';
import ArticleComposer from '@/components/portal/ArticleComposer';

export default function CoordinatorNewSubmissionPage() {
    return (
        <CoordinatorRouteShell title="Submit / Revise Article for Dars">
            <ArticleComposer scope="dars" />
        </CoordinatorRouteShell>
    );
}
