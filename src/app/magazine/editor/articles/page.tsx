'use client';

import EditorRouteShell from '@/components/portal/EditorRouteShell';
import ArticleComposer from '@/components/portal/ArticleComposer';

export default function EditorArticlesPage() {
    return (
        <EditorRouteShell title="Compose & Edit Articles">
            <ArticleComposer scope="editorial" />
        </EditorRouteShell>
    );
}
