import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import MagazineSubNav from '@/components/magazine/MagazineSubNav';
import ArticleDetailClient from '@/components/magazine/ArticleDetailClient';
import { getPublishedArticleBySlug } from '@/lib/public-magazine-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ articleSlug: string }>;
}): Promise<Metadata> {
    const { articleSlug } = await params;
    const { article } = await getPublishedArticleBySlug(articleSlug);
    if (!article) return { title: 'Article Not Found | SUHBA' };
    return {
        title: `${article.title} | SUHBA Magazine`,
        description: article.excerpt || `${article.title} — ${article.authorName}`,
        openGraph: {
            title: `${article.title} | SUHBA Magazine`,
            description: article.excerpt || `${article.title} — ${article.authorName}`,
            images: article.coverImage ? [{ url: article.coverImage, width: 1200, height: 675, alt: article.title }] : undefined,
        },
    };
}

export default async function MagazineArticleDetailPage({
    params,
}: {
    params: Promise<{ articleSlug: string }>;
}) {
    const { articleSlug } = await params;
    const { article, translations, prevArticle, nextArticle } =
        await getPublishedArticleBySlug(articleSlug);
    if (!article) notFound();

    return (
        <div className="min-h-screen bg-background text-foreground">
            <MagazineSubNav />
            <ArticleDetailClient
                article={article}
                translations={translations}
                prevArticle={prevArticle}
                nextArticle={nextArticle}
            />
        </div>
    );
}
