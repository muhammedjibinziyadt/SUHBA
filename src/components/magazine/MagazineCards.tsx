import Link from 'next/link';
import { BookOpen, Calendar, Clock, Eye, FileText } from 'lucide-react';
import type { PublicArticleItem, PublicIssueItem } from '@/lib/public-magazine-data';

export function MagazineIssueCard({ issue }: { issue: PublicIssueItem }) {
    return (
        <Link
            href={`/magazine/issues/${issue.slug}`}
            className="group bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden hover:border-emerald-500/40 transition-all flex flex-col"
        >
            <div className="relative h-56 bg-slate-900 overflow-hidden">
                {issue.coverImage ? (
                    <img
                        src={issue.coverImage}
                        alt={issue.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-900/60 to-slate-950">
                        <BookOpen className="w-12 h-12 text-emerald-400/70" />
                    </div>
                )}
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-slate-950/80 text-emerald-400 text-xs font-semibold backdrop-blur-sm">
                    വാല്യം {issue.volume} • ലക്കം {issue.issueNumber}
                    {issue.month ? ` • ${issue.month}` : ''}
                </span>
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 leading-[1.45] group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {issue.title}
                    </h3>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-200/70 dark:border-slate-800/70">
                    <span className="inline-flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        {issue.articleCount} രചനകൾ
                    </span>
                    {issue.publishedAt && (
                        <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(issue.publishedAt).toLocaleDateString('en-IN')}
                        </span>
                    )}
                </div>
            </div>
        </Link>
    );
}

export function MagazineArticleCard({ article }: { article: PublicArticleItem }) {
    return (
        <Link
            href={`/magazine/articles/${article.slug}`}
            className="group bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden hover:border-emerald-500/40 transition-all flex flex-col justify-between"
        >
            <div>
                <div className="aspect-[16/9] overflow-hidden bg-slate-900 relative">
                    {article.coverImage ? (
                        <img
                            src={article.coverImage}
                            alt={article.title}
                            width={1200}
                            height={675}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                    ) : (
                        <div
                            className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#061822] via-[#0b2f2d] to-[#1e1338] text-emerald-300/75"
                            aria-hidden="true"
                        >
                            <BookOpen className="w-10 h-10 mb-1.5 opacity-80" />
                            <span className="text-[10px] uppercase tracking-[0.22em] text-emerald-200/70">
                                SUHBA
                            </span>
                        </div>
                    )}
                </div>
                <div className="p-6">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                            {article.category}
                        </span>
                        {article.darsName && (
                            <span className="px-3 py-1 rounded-full text-xs bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800">
                                {article.darsName}
                            </span>
                        )}
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] uppercase bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            {article.language}
                        </span>
                    </div>
                    <h3
                        dir={article.language === 'ar' ? 'rtl' : 'ltr'}
                        className={`text-xl font-bold text-slate-900 dark:text-white mb-2 leading-[1.45] group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors ${
                            article.language === 'ar' ? 'font-arabic text-right' : ''
                        }`}
                    >
                        {article.title}
                    </h3>
                    {article.excerpt && (
                        <p
                            dir={article.language === 'ar' ? 'rtl' : 'ltr'}
                            className="magazine-card-desc text-slate-600 dark:text-slate-400 line-clamp-3"
                        >
                            {article.excerpt}
                        </p>
                    )}
                </div>
            </div>
            <div className="px-6 pb-6 pt-4 border-t border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-700 dark:text-slate-300 truncate max-w-[55%]">
                    {article.authorName}
                </span>
                <div className="flex items-center gap-3 shrink-0">
                    <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {article.readTimeMinutes} മി.
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" />
                        {article.viewCount}
                    </span>
                </div>
            </div>
        </Link>
    );
}
