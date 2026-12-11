'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock, Eye, Minus, Plus } from 'lucide-react';
import type { PublicArticleItem } from '@/lib/public-magazine-data';
import { getCategoryLabel } from './MagazineArchiveClient';

interface ArticleReaderClientProps {
    article: PublicArticleItem;
    prevArticle: { title: string; slug: string } | null;
    nextArticle: { title: string; slug: string } | null;
}

export default function ArticleReaderClient({
    article,
    prevArticle,
    nextArticle,
}: ArticleReaderClientProps) {
    const [scrollProgress, setScrollProgress] = useState(0);
    const [fontSizeLevel, setFontSizeLevel] = useState(1); // 0: small, 1: normal, 2: large

    useEffect(() => {
        if (article._id) {
            fetch('/api/analytics', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ eventType: 'article_view', targetId: article._id }),
            }).catch(() => {});
        }

        const handleScroll = () => {
            const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (totalHeight <= 0) {
                setScrollProgress(100);
                return;
            }
            const progress = Math.min(100, Math.max(0, (window.scrollY / totalHeight) * 100));
            setScrollProgress(progress);
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [article._id]);

    const paragraphs = article.content
        .split(/\r?\n\s*\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean);

    const fontClass =
        fontSizeLevel === 0
            ? 'text-base leading-[2]'
            : fontSizeLevel === 2
            ? 'text-xl sm:text-2xl leading-[2.15]'
            : 'text-lg sm:text-xl leading-[2.05]';

    return (
        <article className="relative py-24 sm:py-32 bg-background min-h-screen">
            {/* Reading Progress Bar */}
            <div className="fixed top-0 left-0 right-0 h-1 bg-slate-200 dark:bg-slate-800 z-50">
                <div
                    className="h-full bg-emerald-600 transition-all duration-150"
                    style={{ width: `${scrollProgress}%` }}
                />
            </div>

            <div className="container mx-auto px-4 sm:px-6 max-w-3xl">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    <Link
                        href={article.issueSlug ? `/magazine/${article.issueSlug}` : '/magazine'}
                        className="inline-flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 font-medium hover:underline"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>
                            {article.issueTitle ? article.issueTitle : 'മാഗസിൻ ശേഖരത്തിലേക്ക്'}
                        </span>
                    </Link>

                    <div className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full p-1">
                        <button
                            type="button"
                            onClick={() => setFontSizeLevel((prev) => Math.max(0, prev - 1))}
                            disabled={fontSizeLevel === 0}
                            aria-label="Decrease reading font size"
                            className="p-1.5 rounded-full text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-40"
                        >
                            <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                            A
                        </span>
                        <button
                            type="button"
                            onClick={() => setFontSizeLevel((prev) => Math.min(2, prev + 1))}
                            disabled={fontSizeLevel === 2}
                            aria-label="Increase reading font size"
                            className="p-1.5 rounded-full text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-40"
                        >
                            <Plus className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>

                <header className="mb-10">
                    <div className="flex flex-wrap items-center gap-2.5 mb-4">
                        <span className="px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                            {getCategoryLabel(article.category)}
                        </span>
                        {article.issueTitle && article.issueSlug && (
                            <Link
                                href={`/magazine/${article.issueSlug}`}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40"
                            >
                                <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                                <span>{article.issueTitle}</span>
                            </Link>
                        )}
                    </div>

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6 leading-[1.35]">
                        {article.title}
                    </h1>

                    {article.excerpt && (
                        <p className="text-lg text-slate-600 dark:text-slate-400 leading-[1.85] mb-6">
                            {article.excerpt}
                        </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-slate-200 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-400">
                        <div>
                            <p className="font-bold text-slate-900 dark:text-white">{article.authorName}</p>
                            {article.darsName && (
                                <p className="text-xs text-slate-500">
                                    {article.darsName}
                                    {article.darsPlace ? `, ${article.darsPlace}` : ''}
                                </p>
                            )}
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-xs">
                            <span className="inline-flex items-center gap-1.5">
                                <Clock className="w-4 h-4 text-emerald-600" />
                                {article.readTimeMinutes} മിനിറ്റ് വായന
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Eye className="w-4 h-4 text-emerald-600" />
                                {article.viewCount} വായനക്കാർ
                            </span>
                            {article.publishedAt && (
                                <span className="inline-flex items-center gap-1.5">
                                    <Calendar className="w-4 h-4 text-emerald-600" />
                                    {new Date(article.publishedAt).toLocaleDateString('en-IN')}
                                </span>
                            )}
                        </div>
                    </div>
                </header>

                {article.coverImage && (
                    <div className="rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 mb-10 max-h-[460px]">
                        <img
                            src={article.coverImage}
                            alt={article.title}
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}

                <div className={`space-y-6 text-slate-800 dark:text-slate-200 ${fontClass}`}>
                    {paragraphs.length > 0 ? (
                        paragraphs.map((para, idx) => (
                            <p key={idx} className="whitespace-pre-line">
                                {para}
                            </p>
                        ))
                    ) : (
                        <p className="whitespace-pre-line">{article.content}</p>
                    )}
                </div>

                {(prevArticle || nextArticle) && (
                    <nav className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-14 pt-8 border-t border-slate-200 dark:border-slate-800">
                        {prevArticle ? (
                            <Link
                                href={`/read/${prevArticle.slug}`}
                                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 transition-all"
                            >
                                <span className="inline-flex items-center gap-1 text-xs text-slate-500 mb-1">
                                    <ArrowLeft className="w-3.5 h-3.5" />
                                    മുമ്പത്തെ രചന
                                </span>
                                <p className="font-bold text-slate-900 dark:text-white line-clamp-2">
                                    {prevArticle.title}
                                </p>
                            </Link>
                        ) : (
                            <div />
                        )}
                        {nextArticle && (
                            <Link
                                href={`/read/${nextArticle.slug}`}
                                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 transition-all text-right"
                            >
                                <span className="inline-flex items-center gap-1 text-xs text-slate-500 mb-1">
                                    അടുത്ത രചന
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </span>
                                <p className="font-bold text-slate-900 dark:text-white line-clamp-2">
                                    {nextArticle.title}
                                </p>
                            </Link>
                        )}
                    </nav>
                )}
            </div>
        </article>
    );
}
