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
    title: 'All Articles | SUHBA Magazine',
};

export default async function MagazineArticlesPage() {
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
                heading="എല്ലാ രചനകളും"
                subheading="സുഫ്ഫ ദർസ് വിദ്യാർത്ഥികളുടെയും പണ്ഡിതരുടെയും പ്രസിദ്ധീകരിച്ച ലേഖനങ്ങളും കവിതകളും പഠനങ്ങളും."
            />
        </div>
    );
}
