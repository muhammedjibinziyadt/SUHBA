import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock, Download, FileText } from 'lucide-react';
import AnalyticsTracker from '@/components/sections/AnalyticsTracker';
import { getPublishedIssueBySlug } from '@/lib/public-magazine-data';
import { getCategoryLabel } from '@/components/sections/MagazineArchiveClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const { issue } = await getPublishedIssueBySlug(slug);
    if (!issue) return { title: 'Issue Not Found | SUHBA' };
    return {
        title: `${issue.title} | SUHBA Magazine`,
        description: issue.description || `SUHBA Volume ${issue.volume}, Issue ${issue.issueNumber}`,
    };
}

export default async function MagazineIssuePage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const { issue, articles } = await getPublishedIssueBySlug(slug);
    if (!issue) notFound();

    return (
        <section className="relative py-24 sm:py-32 bg-background min-h-screen">
            <AnalyticsTracker eventType="issue_view" targetId={issue._id} />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
                <Link
                    href="/magazine"
                    className="inline-flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 font-medium hover:underline mb-8"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>മാഗസിൻ ശേഖരത്തിലേക്ക്</span>
                </Link>

                <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden mb-14 grid grid-cols-1 md:grid-cols-12">
                    <div className="md:col-span-5 bg-slate-900 min-h-[280px] relative">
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
                            </span>
                            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4 leading-[1.35]">
                                {issue.title}
                            </h1>
                            {issue.description && (
                                <p className="text-slate-600 dark:text-slate-400 leading-[1.85] mb-6">
                                    {issue.description}
                                </p>
                            )}
                        </div>
                        <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                            <span className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
                                <FileText className="w-4 h-4 text-emerald-600" />
                                {articles.length} രചനകൾ
                            </span>
                            {issue.publishedAt && (
                                <span className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
                                    <Calendar className="w-4 h-4 text-emerald-600" />
                                    {new Date(issue.publishedAt).toLocaleDateString('en-IN')}
                                </span>
                            )}
                            {issue.pdfUrl && (
                                <a
                                    href={issue.pdfUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 ml-auto bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-colors"
                                >
                                    <Download className="w-4 h-4" />
                                    <span>PDF ഡൗൺലോഡ്</span>
                                </a>
                            )}
                        </div>
                    </div>
                </div>

                <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 leading-[1.4]">
                        ഈ പതിപ്പിലെ രചനകൾ
                    </h2>

                    {articles.length === 0 ? (
                        <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-10 text-center text-slate-500">
                            ഈ പതിപ്പിൽ രചനകളൊന്നും ഇതുവരെ ചേർത്തിട്ടില്ല.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {articles.map((article, idx) => (
                                <Link
                                    key={article._id}
                                    href={`/read/${article.slug}`}
                                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 hover:border-emerald-500/40 transition-all"
                                >
                                    <div className="flex items-start gap-4">
                                        <span className="w-9 h-9 rounded-xl bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 font-bold text-sm flex items-center justify-center shrink-0 mt-0.5">
                                            {idx + 1}
                                        </span>
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                                    {getCategoryLabel(article.category)}
                                                </span>
                                                {article.darsName && (
                                                    <span className="text-xs text-slate-500">
                                                        • {article.darsName}
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-[1.4]">
                                                {article.title}
                                            </h3>
                                            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                                                {article.authorName}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 text-xs text-slate-500 shrink-0 pl-13 sm:pl-0">
                                        <span className="inline-flex items-center gap-1">
                                            <Clock className="w-3.5 h-3.5" />
                                            {article.readTimeMinutes} മിനിറ്റ്
                                        </span>
                                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                                            വായിക്കുക
                                            <ArrowRight className="w-4 h-4" />
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
