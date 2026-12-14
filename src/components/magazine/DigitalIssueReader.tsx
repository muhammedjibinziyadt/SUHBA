'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
    ArrowLeft,
    BookOpen,
    ChevronLeft,
    ChevronRight,
    FileText,
    List,
    Maximize2,
    Minimize2,
    Minus,
    Plus,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';
import type { MagazineBlock, MagazineIssuePage } from '@/lib/magazine-blocks';

interface DigitalIssueReaderProps {
    issueId: string;
    issueSlug: string;
    issueTitle: string;
    volume: number;
    issueNumber: number;
    pdfUrl?: string;
    pages: MagazineIssuePage[];
}

function renderBlock(block: MagazineBlock) {
    const dir = block.rtl ? 'rtl' : 'ltr';
    const alignClass =
        block.align === 'center'
            ? 'text-center'
            : block.align === 'right' || block.rtl
            ? 'text-right'
            : block.align === 'justify'
            ? 'text-justify'
            : '';

    switch (block.type) {
        case 'section_divider':
            return (
                <div className="py-2 flex items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                        {block.content}
                    </span>
                    <span className="flex-1 h-px bg-emerald-500/30" />
                </div>
            );
        case 'heading':
            return (
                <h2
                    dir={dir}
                    className={`text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-[1.35] ${
                        block.rtl ? 'font-arabic text-right' : ''
                    } ${alignClass}`}
                >
                    {block.content}
                </h2>
            );
        case 'subtitle':
            return (
                <p
                    dir={dir}
                    className={`text-base sm:text-lg text-slate-600 dark:text-slate-400 font-medium leading-[1.7] ${alignClass}`}
                >
                    {block.content}
                </p>
            );
        case 'author_info':
            return (
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pb-3 border-b border-slate-200 dark:border-slate-800">
                    <span className="font-semibold text-slate-900 dark:text-white">{block.content}</span>
                    {block.attribution && <span>• {block.attribution}</span>}
                </div>
            );
        case 'image':
        case 'full_image':
            return block.mediaUrl ? (
                <figure className="my-4">
                    <img
                        src={block.mediaUrl}
                        alt={block.caption || 'Magazine illustration'}
                        className={`w-full rounded-2xl object-cover border border-slate-200 dark:border-slate-800 ${
                            block.type === 'full_image' ? 'max-h-[420px]' : 'max-h-[300px]'
                        }`}
                    />
                    {block.caption && (
                        <figcaption className="text-xs text-slate-500 mt-2 text-center">
                            {block.caption}
                        </figcaption>
                    )}
                </figure>
            ) : null;
        case 'image_caption':
            return (
                <p className="text-xs italic text-slate-500 dark:text-slate-400 text-center">
                    {block.caption || block.content}
                </p>
            );
        case 'pull_quote':
            return (
                <blockquote
                    dir={dir}
                    className="my-4 p-5 rounded-2xl bg-emerald-500/10 border-l-4 border-emerald-600 text-slate-900 dark:text-slate-100 italic"
                >
                    <p className="text-base sm:text-lg leading-[1.8]">&ldquo;{block.content}&rdquo;</p>
                    {block.attribution && (
                        <footer className="text-xs text-emerald-700 dark:text-emerald-400 mt-2 font-semibold">
                            — {block.attribution}
                        </footer>
                    )}
                </blockquote>
            );
        case 'arabic_text':
            return (
                <div
                    dir="rtl"
                    className="font-arabic text-right text-lg sm:text-xl leading-[2.1] text-slate-900 dark:text-slate-100 whitespace-pre-line bg-slate-100/70 dark:bg-slate-950/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-800"
                >
                    {block.content}
                </div>
            );
        case 'poetry_block':
            return (
                <pre
                    dir={dir}
                    className={`font-sans whitespace-pre-wrap leading-[2.1] text-center text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 ${
                        block.rtl ? 'font-arabic' : ''
                    }`}
                >
                    {block.content}
                </pre>
            );
        case 'two_column':
            return (
                <div className="grid sm:grid-cols-2 gap-4 text-sm leading-[1.9] text-slate-800 dark:text-slate-200">
                    <p className="whitespace-pre-line">{block.content}</p>
                    <p className="whitespace-pre-line">{block.secondaryContent}</p>
                </div>
            );
        case 'three_column':
            return (
                <div className="grid md:grid-cols-3 gap-4 text-sm leading-[1.85] text-slate-800 dark:text-slate-200">
                    <p className="whitespace-pre-line">{block.content}</p>
                    <p className="whitespace-pre-line">{block.secondaryContent}</p>
                    <p className="whitespace-pre-line">{block.thirdContent}</p>
                </div>
            );
        case 'references':
            return (
                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                    <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">
                        {block.content || 'References'}
                    </h4>
                    <ol className="list-decimal list-inside space-y-1 text-xs text-slate-600 dark:text-slate-400">
                        {(block.items || []).map((item, idx) => (
                            <li key={idx}>{item}</li>
                        ))}
                    </ol>
                </div>
            );
        case 'rich_text':
            return (
                <div
                    dir={dir}
                    className={`prose dark:prose-invert max-w-none leading-[2] text-slate-800 dark:text-slate-200 ${
                        block.rtl ? 'text-right font-arabic' : ''
                    } ${alignClass}`}
                    dangerouslySetInnerHTML={{ __html: block.content }}
                />
            );
        case 'paragraph':
        default:
            return (
                <p
                    dir={dir}
                    className={`whitespace-pre-line leading-[2] text-slate-800 dark:text-slate-200 ${alignClass}`}
                >
                    {block.content}
                </p>
            );
    }
}

export default function DigitalIssueReader({
    issueId,
    issueSlug,
    issueTitle,
    volume,
    issueNumber,
    pdfUrl,
    pages,
}: DigitalIssueReaderProps) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const touchStartX = useRef<number | null>(null);

    const [mode, setMode] = useState<'book' | 'accessible'>('book');
    const [currentPageIdx, setCurrentPageIdx] = useState(0);
    const [zoom, setZoom] = useState(1);
    const [fontScale, setFontScale] = useState(1);
    const [showToc, setShowToc] = useState(false);
    const [showThumbs, setShowThumbs] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);

    const totalPages = pages.length;

    useEffect(() => {
        if (!issueId) return;
        fetch('/api/analytics', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ eventType: 'issue_view', targetId: issueId }),
        }).catch(() => {});
    }, [issueId]);

    const goNext = useCallback(() => {
        setCurrentPageIdx((prev) => {
            const step = typeof window !== 'undefined' && window.innerWidth >= 1024 ? 2 : 1;
            return Math.min(Math.max(0, totalPages - 1), prev + step);
        });
    }, [totalPages]);

    const goPrev = useCallback(() => {
        setCurrentPageIdx((prev) => {
            const step = typeof window !== 'undefined' && window.innerWidth >= 1024 ? 2 : 1;
            return Math.max(0, prev - step);
        });
    }, []);

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (mode !== 'book') return;
            if (e.key === 'ArrowRight') goNext();
            if (e.key === 'ArrowLeft') goPrev();
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [mode, goNext, goPrev]);

    const toggleFullscreen = async () => {
        try {
            if (!document.fullscreenElement && containerRef.current) {
                await containerRef.current.requestFullscreen();
                setIsFullscreen(true);
            } else if (document.fullscreenElement) {
                await document.exitFullscreen();
                setIsFullscreen(false);
            }
        } catch {
            // Browser denied fullscreen
        }
    };

    const leftPage = pages[currentPageIdx] || null;
    const rightPage = pages[currentPageIdx + 1] || null;

    return (
        <div
            ref={containerRef}
            className="min-h-screen bg-background text-foreground pt-24 pb-16 px-4 sm:px-6"
        >
            <div className="max-w-7xl mx-auto">
                {/* Reader Control Toolbar */}
                <div className="bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 sm:p-4 mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <Link
                            href={`/magazine/issues/${issueSlug}`}
                            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:underline shrink-0"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span>പതിപ്പിലേക്ക്</span>
                        </Link>
                        <span className="text-slate-400 hidden sm:inline">|</span>
                        <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                                {issueTitle}
                            </p>
                            <p className="text-[11px] text-slate-500">
                                വാല്യം {volume} • ലക്കം {issueNumber}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {/* Mode Switcher */}
                        <div className="inline-flex bg-white dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
                            <button
                                type="button"
                                onClick={() => setMode('book')}
                                className={`px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                                    mode === 'book'
                                        ? 'bg-emerald-600 text-white'
                                        : 'text-slate-600 dark:text-slate-300'
                                }`}
                            >
                                <BookOpen className="w-3.5 h-3.5" />
                                <span>Book Mode</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setMode('accessible')}
                                className={`px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                                    mode === 'accessible'
                                        ? 'bg-emerald-600 text-white'
                                        : 'text-slate-600 dark:text-slate-300'
                                }`}
                            >
                                <FileText className="w-3.5 h-3.5" />
                                <span>Reading Mode</span>
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowToc((prev) => !prev)}
                            className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-medium inline-flex items-center gap-1.5 hover:border-emerald-500/40"
                        >
                            <List className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Contents</span>
                        </button>

                        {mode === 'book' ? (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setShowThumbs((prev) => !prev)}
                                    className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs hover:border-emerald-500/40"
                                >
                                    Pages
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.1).toFixed(2)))}
                                    className="p-1.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                                    aria-label="Zoom out"
                                >
                                    <ZoomOut className="w-4 h-4" />
                                </button>
                                <span className="text-xs font-medium px-1">{Math.round(zoom * 100)}%</span>
                                <button
                                    type="button"
                                    onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(2)))}
                                    className="p-1.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                                    aria-label="Zoom in"
                                >
                                    <ZoomIn className="w-4 h-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={toggleFullscreen}
                                    className="p-1.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                                    aria-label="Toggle fullscreen"
                                >
                                    {isFullscreen ? (
                                        <Minimize2 className="w-4 h-4" />
                                    ) : (
                                        <Maximize2 className="w-4 h-4" />
                                    )}
                                </button>
                            </>
                        ) : (
                            <div className="inline-flex items-center gap-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2 py-1">
                                <button
                                    type="button"
                                    onClick={() => setFontScale((s) => Math.max(0.85, +(s - 0.1).toFixed(2)))}
                                    aria-label="Decrease text size"
                                    className="p-1"
                                >
                                    <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="text-xs font-semibold px-1">A</span>
                                <button
                                    type="button"
                                    onClick={() => setFontScale((s) => Math.min(1.4, +(s + 0.1).toFixed(2)))}
                                    aria-label="Increase text size"
                                    className="p-1"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        )}

                        {pdfUrl && (
                            <a
                                href={pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500"
                            >
                                PDF
                            </a>
                        )}
                    </div>
                </div>

                {/* Collapsible Generated Table of Contents */}
                {showToc && (
                    <div className="mb-6 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                            ഉള്ളടക്കം (Table of Contents)
                        </h3>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                            {pages.map((pg, idx) => (
                                <button
                                    key={pg.id}
                                    type="button"
                                    onClick={() => {
                                        setCurrentPageIdx(idx);
                                        setShowToc(false);
                                    }}
                                    className={`text-left px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                                        idx === currentPageIdx
                                            ? 'bg-emerald-600 text-white border-emerald-600'
                                            : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-emerald-500/40'
                                    }`}
                                >
                                    <span className="truncate font-medium">{pg.title}</span>
                                    <span className="text-[11px] opacity-75 shrink-0">P.{pg.pageNumber}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {totalPages === 0 ? (
                    <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center text-slate-500">
                        ഈ പതിപ്പിൽ പേജുകളോ രചനകളോ ഇതുവരെ ചേർത്തിട്ടില്ല.
                    </div>
                ) : mode === 'book' ? (
                    /* MODE A: BOOK MODE */
                    <div
                        onTouchStart={(e) => {
                            touchStartX.current = e.changedTouches[0]?.clientX ?? null;
                        }}
                        onTouchEnd={(e) => {
                            if (touchStartX.current === null) return;
                            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
                            const diff = touchStartX.current - endX;
                            if (diff > 50) goNext();
                            if (diff < -50) goPrev();
                            touchStartX.current = null;
                        }}
                        className="space-y-6"
                    >
                        <div
                            style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
                            className="transition-transform duration-200 grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-0 bg-slate-100 dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
                        >
                            {leftPage && (
                                <div className="p-6 sm:p-10 bg-white dark:bg-slate-900 min-h-[540px] lg:border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                                    <div className="space-y-5">
                                        {leftPage.blocks.map((blk) => (
                                            <div key={blk.id}>{renderBlock(blk)}</div>
                                        ))}
                                    </div>
                                    <div className="pt-6 mt-6 border-t border-slate-100 dark:border-slate-800 flex justify-between text-xs text-slate-400">
                                        <span>{leftPage.sectionTitle || issueTitle}</span>
                                        <span>Page {leftPage.pageNumber}</span>
                                    </div>
                                </div>
                            )}

                            {rightPage ? (
                                <div className="hidden lg:flex p-10 bg-white dark:bg-slate-900 min-h-[540px] flex-col justify-between">
                                    <div className="space-y-5">
                                        {rightPage.blocks.map((blk) => (
                                            <div key={blk.id}>{renderBlock(blk)}</div>
                                        ))}
                                    </div>
                                    <div className="pt-6 mt-6 border-t border-slate-100 dark:border-slate-800 flex justify-between text-xs text-slate-400">
                                        <span>{rightPage.sectionTitle || issueTitle}</span>
                                        <span>Page {rightPage.pageNumber}</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="hidden lg:flex p-10 bg-slate-50 dark:bg-slate-950/70 min-h-[540px] items-center justify-center text-slate-400 text-sm">
                                    പതിപ്പിന്റെ അവസാനം • {issueTitle}
                                </div>
                            )}
                        </div>

                        {/* Page Navigation Controls */}
                        <div className="flex items-center justify-center gap-4">
                            <button
                                type="button"
                                onClick={goPrev}
                                disabled={currentPageIdx === 0}
                                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-semibold disabled:opacity-40"
                            >
                                <ChevronLeft className="w-4 h-4" />
                                <span>Previous</span>
                            </button>
                            <span className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
                                Page {currentPageIdx + 1} of {totalPages}
                            </span>
                            <button
                                type="button"
                                onClick={goNext}
                                disabled={currentPageIdx >= totalPages - 1}
                                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-emerald-600 text-white text-xs sm:text-sm font-semibold disabled:opacity-40"
                            >
                                <span>Next</span>
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Collapsible Page Thumbnails Strip */}
                        {showThumbs && (
                            <div className="flex gap-2 overflow-x-auto pb-2 pt-2">
                                {pages.map((pg, idx) => (
                                    <button
                                        key={pg.id}
                                        type="button"
                                        onClick={() => setCurrentPageIdx(idx)}
                                        className={`shrink-0 w-32 p-3 rounded-xl border text-left transition-all ${
                                            idx === currentPageIdx || idx === currentPageIdx + 1
                                                ? 'border-emerald-500 bg-emerald-500/10'
                                                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900'
                                        }`}
                                    >
                                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                            Page {pg.pageNumber}
                                        </span>
                                        <p className="text-xs font-medium text-slate-800 dark:text-slate-200 line-clamp-2 mt-1">
                                            {pg.title}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    /* MODE B: ACCESSIBLE READING MODE */
                    <div
                        className="max-w-3xl mx-auto space-y-10"
                        style={{ fontSize: `${fontScale}rem` }}
                    >
                        {pages.map((pg) => (
                            <section
                                key={pg.id}
                                id={`reader-page-${pg.pageNumber}`}
                                className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 space-y-5"
                            >
                                <div className="flex items-center justify-between text-xs text-slate-500">
                                    <span>{pg.sectionTitle || issueTitle}</span>
                                    <span>Page {pg.pageNumber}</span>
                                </div>
                                {pg.blocks.map((blk) => (
                                    <div key={blk.id}>{renderBlock(blk)}</div>
                                ))}
                            </section>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
