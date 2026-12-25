'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Calendar,
    Clock,
    Download,
    Eye,
    Languages,
    Minus,
    Plus,
} from 'lucide-react';
import type { PublicArticleItem, PublicTranslationItem } from '@/lib/public-magazine-data';

interface ArticleDetailClientProps {
    article: PublicArticleItem;
    translations: PublicTranslationItem[];
    prevArticle: { title: string; slug: string } | null;
    nextArticle: { title: string; slug: string } | null;
}

const LANG_NAMES: Record<string, string> = {
    ml: 'മലയാളം',
    ar: 'العربية',
    en: 'English',
};

export default function ArticleDetailClient({
    article,
    translations,
    prevArticle,
    nextArticle,
}: ArticleDetailClientProps) {
    const [scrollProgress, setScrollProgress] = useState(0);
    const [fontSizeLevel, setFontSizeLevel] = useState(1);
    const [activeLang, setActiveLang] = useState<string>(article.language || 'ml');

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
            setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / totalHeight) * 100)));
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [article._id]);

    const activeTranslation =
        activeLang === article.language
            ? null
            : translations.find((t) => t.language === activeLang) || null;

    const displayedTitle = activeTranslation ? activeTranslation.title : article.title;
    const displayedSubtitle = activeTranslation ? activeTranslation.subtitle : article.subtitle;
    const displayedExcerpt = activeTranslation ? activeTranslation.excerpt : article.excerpt;
    const displayedContent = activeTranslation ? activeTranslation.content : article.content;
    const displayedHtml = activeTranslation ? activeTranslation.contentHtml : article.contentHtml;
    const isRtl = activeLang === 'ar';

    const paragraphs = displayedContent
        .split(/\r?\n\s*\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean);

    const fontClass =
        fontSizeLevel === 0
            ? 'text-[16px] leading-[1.92]'
            : fontSizeLevel === 2
            ? 'text-[19px] sm:text-[21px] leading-[2.08]'
            : 'magazine-article-body';

    return (
        <article className="relative py-12 sm:py-16 bg-background min-h-screen overflow-hidden">
            <img
                src="/images/magazine/open-book.svg"
                alt=""
                width={220}
                height={172}
                loading="lazy"
                decoding="async"
                aria-hidden="true"
                className="hidden xl:block pointer-events-none select-none fixed bottom-8 right-6 w-48 h-auto opacity-25 dark:opacity-15 z-0"
            />
            <div className="fixed top-0 left-0 right-0 h-1 bg-slate-200 dark:bg-slate-800 z-50">
                <div
                    className="h-full bg-emerald-600 transition-all duration-150"
                    style={{ width: `${scrollProgress}%` }}
                />
            </div>

            <div className="container mx-auto px-4 sm:px-6 max-w-3xl relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    <Link
                        href={article.issueSlug ? `/magazine/issues/${article.issueSlug}` : '/magazine/articles'}
                        className="inline-flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 font-medium hover:underline"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>{article.issueTitle ? article.issueTitle : 'എല്ലാ രചനകളും'}</span>
                    </Link>

                    <div className="flex items-center gap-2">
                        {translations.length > 0 && (
                            <div className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full p-1">
                                <Languages className="w-3.5 h-3.5 text-emerald-600 ml-2" />
                                <button
                                    type="button"
                                    onClick={() => setActiveLang(article.language)}
                                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                                        activeLang === article.language
                                            ? 'bg-emerald-600 text-white'
                                            : 'text-slate-600 dark:text-slate-300'
                                    }`}
                                >
                                    {LANG_NAMES[article.language] || article.language}
                                </button>
                                {translations.map((tr) => (
                                    <button
                                        key={tr._id}
                                        type="button"
                                        onClick={() => setActiveLang(tr.language)}
                                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                                            activeLang === tr.language
                                                ? 'bg-emerald-600 text-white'
                                                : 'text-slate-600 dark:text-slate-300'
                                        }`}
                                    >
                                        {LANG_NAMES[tr.language] || tr.language}
                                    </button>
                                ))}
                            </div>
                        )}

                        <div className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full p-1">
                            <button
                                type="button"
                                onClick={() => setFontSizeLevel((prev) => Math.max(0, prev - 1))}
                                disabled={fontSizeLevel === 0}
                                aria-label="Decrease reading font size"
                                className="p-1.5 rounded-full text-slate-600 dark:text-slate-300 disabled:opacity-40"
                            >
                                <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2 text-xs font-semibold text-slate-700 dark:text-slate-300">A</span>
                            <button
                                type="button"
                                onClick={() => setFontSizeLevel((prev) => Math.min(2, prev + 1))}
                                disabled={fontSizeLevel === 2}
                                aria-label="Increase reading font size"
                                className="p-1.5 rounded-full text-slate-600 dark:text-slate-300 disabled:opacity-40"
                            >
                                <Plus className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                </div>

                <header dir={isRtl ? 'rtl' : 'ltr'} className={`mb-10 ${isRtl ? 'text-right' : ''}`}>
                    <div className="flex flex-wrap items-center gap-2.5 mb-4">
                        {article.categorySlug ? (
                            <Link
                                href={`/magazine/categories/${article.categorySlug}`}
                                className="px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20"
                            >
                                {article.category}
                            </Link>
                        ) : (
                            <span className="px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                                {article.category}
                            </span>
                        )}
                        {article.issueTitle && article.issueSlug && (
                            <Link
                                href={`/magazine/issues/${article.issueSlug}`}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40"
                            >
                                <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                                <span>{article.issueTitle}</span>
                            </Link>
                        )}
                    </div>

                    <h1
                        className={`magazine-article-heading font-bold text-slate-900 dark:text-white mb-4 ${
                            isRtl ? 'font-arabic' : ''
                        }`}
                    >
                        {displayedTitle}
                    </h1>

                    {displayedSubtitle && (
                        <p className="text-xl text-slate-700 dark:text-slate-300 font-medium mb-4 leading-[1.6]">
                            {displayedSubtitle}
                        </p>
                    )}

                    {displayedExcerpt && (
                        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-[1.85] mb-6">
                            {displayedExcerpt}
                        </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-slate-200 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-400">
                        <div>
                            {article.authorSlug ? (
                                <Link
                                    href={`/magazine/authors/${article.authorSlug}`}
                                    className="font-bold text-slate-900 dark:text-white hover:text-emerald-600"
                                >
                                    {article.authorName}
                                </Link>
                            ) : (
                                <p className="font-bold text-slate-900 dark:text-white">{article.authorName}</p>
                            )}
                            {article.darsName && (
                                <p className="text-xs text-slate-500">
                                    {article.darsSlug ? (
                                        <Link href={`/magazine/dars/${article.darsSlug}`} className="hover:underline">
                                            {article.darsName}
                                        </Link>
                                    ) : (
                                        article.darsName
                                    )}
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
                    <div className="rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 mb-10 aspect-[16/9] max-h-[480px] bg-slate-900">
                        <img
                            src={article.coverImage}
                            alt={displayedTitle}
                            width={1200}
                            height={675}
                            loading="eager"
                            decoding="async"
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}

                {article.documentUrl && (
                    <div className="mb-8 p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-between gap-4">
                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                            അറ്റാച്ച് ചെയ്ത രേഖ ({article.documentType?.toUpperCase() || 'Document'})
                        </span>
                        <a
                            href={article.documentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                        >
                            <Download className="w-3.5 h-3.5" />
                            <span>ഡൗൺലോഡ്</span>
                        </a>
                    </div>
                )}

                {displayedHtml ? (
                    <div
                        dir={isRtl ? 'rtl' : 'ltr'}
                        className={`prose dark:prose-invert max-w-none text-slate-800 dark:text-slate-200 ${
                            isRtl ? 'text-right font-arabic' : ''
                        } ${fontClass}`}
                        dangerouslySetInnerHTML={{ __html: displayedHtml }}
                    />
                ) : (
                    <div
                        dir={isRtl ? 'rtl' : 'ltr'}
                        className={`space-y-6 text-slate-800 dark:text-slate-200 ${
                            isRtl ? 'text-right font-arabic' : ''
                        } ${fontClass}`}
                    >
                        {paragraphs.length > 0 ? (
                            paragraphs.map((para, idx) => (
                                <p key={idx} className="whitespace-pre-line">
                                    {para}
                                </p>
                            ))
                        ) : (
                            <p className="whitespace-pre-line">{displayedContent}</p>
                        )}
                    </div>
                )}

                {article.references && article.references.length > 0 && (
                    <section className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
                            അവലംബങ്ങൾ (References)
                        </h3>
                        <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                            {article.references.map((ref, idx) => (
                                <li key={idx}>{ref}</li>
                            ))}
                        </ol>
                    </section>
                )}

                {(prevArticle || nextArticle) && (
                    <nav className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-14 pt-8 border-t border-slate-200 dark:border-slate-800">
                        {prevArticle ? (
                            <Link
                                href={`/magazine/articles/${prevArticle.slug}`}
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
                                href={`/magazine/articles/${nextArticle.slug}`}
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
