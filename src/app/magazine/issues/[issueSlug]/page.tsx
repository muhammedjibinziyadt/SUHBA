import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { ArrowLeft, BookOpen, Calendar, Download, List } from 'lucide-react';
import MagazineSubNav from '@/components/magazine/MagazineSubNav';
import { MagazineArticleCard } from '@/components/magazine/MagazineCards';
import AnalyticsTracker from '@/components/sections/AnalyticsTracker';
import { getPublishedIssueBySlug } from '@/lib/public-magazine-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ issueSlug: string }>;
}): Promise<Metadata> {
    const { issueSlug } = await params;
    const { issue } = await getPublishedIssueBySlug(issueSlug);
    if (!issue) return { title: 'Issue Not Found | SUHBA' };
    return {
        title: `${issue.title} | SUHBA Magazine`,
        description: issue.description || `SUHBA Volume ${issue.volume}, Issue ${issue.issueNumber}`,
    };
}

export default async function SingleIssuePage({
    params,
}: {
    params: Promise<{ issueSlug: string }>;
}) {
    const { issueSlug } = await params;
    const { issue, articles } = await getPublishedIssueBySlug(issueSlug);
    if (!issue) notFound();

    return (
        <div className="min-h-screen bg-background text-foreground">
            <MagazineSubNav />
            <AnalyticsTracker eventType="issue_view" targetId={issue._id} />

            <section className="py-12 sm:py-16">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
                    <Link
                        href="/magazine/issues"
                        className="inline-flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 font-medium hover:underline mb-8"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>എല്ലാ പതിപ്പുകളിലേക്കും</span>
                    </Link>

                    <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden mb-14 grid grid-cols-1 md:grid-cols-12">
                        <div className="md:col-span-5 bg-slate-900 min-h-[280px]">
                            {issue.coverImage ? (
                                <img
                                    src={issue.coverImage}
                                    alt={issue.title}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-900/70 to-slate-950 p-10">
                                    <BookOpen className="w-16 h-16 text-emerald-400/70" />
                                </div>
                            )}
                        </div>
                        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-between">
                            <div>
                                <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-xs font-semibold mb-4">
                                    വാല്യം {issue.volume} • ലക്കം {issue.issueNumber}
                                    {issue.month ? ` • ${issue.month} ${issue.year}` : ''}
                                </span>
                                <h1 className="text-3xl sm:text-4xl font-bold mb-4 leading-[1.35]">
                                    {issue.title}
                                </h1>
                                {issue.description && (
                                    <p className="text-slate-600 dark:text-slate-400 leading-[1.85] mb-4">
                                        {issue.description}
                                    </p>
                                )}
                                {issue.editorsNote && (
                                    <p className="text-sm bg-white dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 leading-[1.8]">
                                        <strong>എഡിറ്റോറിയൽ കുറിപ്പ്:</strong> {issue.editorsNote}
                                    </p>
                                )}
                            </div>
                            <div className="flex flex-wrap items-center gap-3 pt-6 mt-6 border-t border-slate-200 dark:border-slate-800">
                                <Link
                                    href={`/magazine/issues/${issue.slug}/reader`}
                                    className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-full text-sm font-semibold"
                                >
                                    <BookOpen className="w-4 h-4" />
                                    <span>Open Digital Reader</span>
                                </Link>
                                <Link
                                    href={`/magazine/issues/${issue.slug}/contents`}
                                    className="inline-flex items-center gap-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-5 py-2.5 rounded-full text-sm font-semibold"
                                >
                                    <List className="w-4 h-4" />
                                    <span>View Contents</span>
                                </Link>
                                {issue.pdfUrl && (
                                    <a
                                        href={issue.pdfUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-2.5 rounded-full text-sm font-semibold"
                                    >
                                        <Download className="w-4 h-4" />
                                        <span>PDF</span>
                                    </a>
                                )}
                                {issue.publishedAt && (
                                    <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-slate-500">
                                        <Calendar className="w-3.5 h-3.5" />
                                        {new Date(issue.publishedAt).toLocaleDateString('en-IN')}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <h2 className="text-2xl font-bold mb-6">ഈ പതിപ്പിലെ രചനകൾ ({articles.length})</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                        {articles.map((art) => (
                            <MagazineArticleCard key={art._id} article={art} />
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
