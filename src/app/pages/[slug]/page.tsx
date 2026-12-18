import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import dbConnect from '@/lib/db';
import { SitePage } from '@/lib/models';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    await dbConnect();
    const page = (await SitePage.findOne({ slug: slug.toLowerCase(), status: 'published', isVisible: true }).lean()) as Record<string, unknown> | null;
    if (!page) return { title: 'Page Not Found' };
    return {
        title: String(page.seoTitle || page.title),
        description: String(page.metaDescription || ''),
    };
}

export default async function CustomSitePage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    await dbConnect();
    const page = (await SitePage.findOne({ slug: slug.toLowerCase(), status: 'published', isVisible: true }).lean()) as {
        title: string;
        contentHtml?: string;
        featuredImage?: string;
    } | null;

    if (!page) {
        notFound();
    }

    return (
        <main className="min-h-screen bg-background text-foreground pt-28 pb-20 px-4">
            <article className="max-w-4xl mx-auto space-y-8">
                <h1 className="text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
                    {page.title}
                </h1>
                {page.featuredImage && (
                    <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={page.featuredImage} alt={page.title} className="w-full h-auto object-cover" />
                    </div>
                )}
                {page.contentHtml && (
                    <div
                        className="prose dark:prose-invert max-w-none leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: page.contentHtml }}
                    />
                )}
            </article>
        </main>
    );
}
