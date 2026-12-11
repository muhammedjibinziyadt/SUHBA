import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ArticleReaderClient from '@/components/sections/ArticleReaderClient';
import { getPublishedArticleBySlug } from '@/lib/public-magazine-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const { article } = await getPublishedArticleBySlug(slug);
    if (!article) return { title: 'Article Not Found | SUHBA' };
    return {
        title: `${article.title} | SUHBA Magazine`,
        description: article.excerpt || `${article.title} — ${article.authorName}`,
    };
}

export default async function ArticleReaderPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const { article, prevArticle, nextArticle } = await getPublishedArticleBySlug(slug);
    if (!article) notFound();

    return (
        <div className="min-h-screen bg-background text-foreground">
            <ArticleReaderClient
                article={article}
                prevArticle={prevArticle}
                nextArticle={nextArticle}
            />
        </div>
    );
}
