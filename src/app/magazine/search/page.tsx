import { Metadata } from 'next';
import MagazineSubNav from '@/components/magazine/MagazineSubNav';
import MagazineSearchClient from '@/components/magazine/MagazineSearchClient';
import {
    getPublicCategories,
    getPublicDarsList,
    getPublishedArticles,
    getPublishedIssues,
} from '@/lib/public-magazine-data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Search Magazine | SUHBA',
};

export default async function MagazineSearchPage() {
    const [articles, categories, darsList, issues] = await Promise.all([
        getPublishedArticles(60),
        getPublicCategories(),
        getPublicDarsList(),
        getPublishedIssues(),
    ]);

    return (
        <div className="min-h-screen bg-background text-foreground">
            <MagazineSubNav />
            <MagazineSearchClient
                initialArticles={articles}
                categories={categories}
                darsList={darsList}
                issues={issues}
            />
        </div>
    );
}
