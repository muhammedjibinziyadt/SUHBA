import { Metadata } from 'next';
import MagazineArchiveClient from '@/components/sections/MagazineArchiveClient';
import { getPublicDarsList, getPublishedArticles, getPublishedIssues } from '@/lib/public-magazine-data';

export const dynamic = 'force-dynamic';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://noorululama.org';

export const metadata: Metadata = {
    title: 'Digital Magazine | SUHBA',
    description: 'Read SUHBA digital magazine issues, Malayalam student writings, poems, and Islamic scholarship articles.',
    alternates: { canonical: `${siteUrl}/magazine` },
};

export default async function MagazinePage({
    searchParams,
}: {
    searchParams: Promise<{ darsId?: string }>;
}) {
    const resolvedSearch = await searchParams;
    const [issues, articles, darsList] = await Promise.all([
        getPublishedIssues(),
        getPublishedArticles(40),
        getPublicDarsList(),
    ]);

    return (
        <div className="min-h-screen bg-background text-foreground">
            <MagazineArchiveClient
                initialIssues={issues}
                initialArticles={articles}
                darsList={darsList}
                initialDarsId={resolvedSearch?.darsId || ''}
            />
        </div>
    );
}
