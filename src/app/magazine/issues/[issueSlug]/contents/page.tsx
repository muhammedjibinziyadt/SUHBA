import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import MagazineSubNav from '@/components/magazine/MagazineSubNav';
import { getPublishedIssueBySlug } from '@/lib/public-magazine-data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Issue Contents | SUHBA Magazine',
};

export default async function IssueContentsPage({
    params,
}: {
    params: Promise<{ issueSlug: string }>;
}) {
    const { issueSlug } = await params;
    const { issue, articles, readerPages } = await getPublishedIssueBySlug(issueSlug);
    if (!issue) notFound();

    return (
        <div className="min-h-screen bg-background text-foreground">
            <MagazineSubNav />
            <section className="py-12 sm:py-16">
                <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                        <Link
                            href={`/magazine/issues/${issue.slug}`}
                            className="inline-flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 font-medium hover:underline"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span>{issue.title}</span>
                        </Link>
                        <Link
                            href={`/magazine/issues/${issue.slug}/reader`}
                            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold"
                        >
                            <BookOpen className="w-4 h-4" />
                            <span>Digital Reader</span>
                        </Link>
                    </div>

                    <h1 className="text-3xl font-bold mb-2 leading-[1.35]">ഉള്ളടക്കം (Table of Contents)</h1>
                    <p className="text-sm text-slate-500 mb-8">
                        വാല്യം {issue.volume} • ലക്കം {issue.issueNumber} • ആകെ {readerPages.length} പേജുകൾ
                    </p>

                    <div className="space-y-3">
                        {readerPages.map((pg) => {
                            const matchedArticle = pg.articleId
                                ? articles.find((a) => a._id === pg.articleId)
                                : null;
                            const targetHref = matchedArticle
                                ? `/magazine/articles/${matchedArticle.slug}`
                                : `/magazine/issues/${issue.slug}/reader`;

                            return (
                                <Link
                                    key={pg.id}
                                    href={targetHref}
                                    className="group flex items-center justify-between gap-4 p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 transition-all"
                                >
                                    <div className="flex items-center gap-4 min-w-0">
                                        <span className="w-10 h-10 rounded-xl bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 font-bold text-sm flex items-center justify-center shrink-0">
                                            {pg.pageNumber}
                                        </span>
                                        <div className="min-w-0">
                                            {pg.sectionTitle && (
                                                <p className="text-[11px] font-semibold uppercase text-emerald-600 dark:text-emerald-400">
                                                    {pg.sectionTitle}
                                                </p>
                                            )}
                                            <h2 className="font-bold text-slate-900 dark:text-white truncate group-hover:text-emerald-600">
                                                {pg.title}
                                            </h2>
                                            {matchedArticle && (
                                                <p className="text-xs text-slate-500 truncate">
                                                    {matchedArticle.authorName}
                                                    {matchedArticle.darsName ? ` • ${matchedArticle.darsName}` : ''}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 shrink-0">
                                        <span>വായിക്കുക</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>
        </div>
    );
}
