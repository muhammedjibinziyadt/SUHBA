'use client';

import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ArrowRight, Sparkles } from 'lucide-react';
import { isPortalPath } from '@/lib/portal-routes';
import './InaugurationOverlay.css';

const EXIT_DURATION_MS = 1520;
const REDUCED_EXIT_MS = 300;

interface MoteConfig {
    left: string;
    top: string;
    size: number;
    color: string;
    dur: string;
    delay: string;
    driftX: string;
    opacity: number;
}

const ATMOSPHERIC_MOTES: MoteConfig[] = [
    { left: '12%', top: '76%', size: 4, color: '#6ee7b7', dur: '10s', delay: '0s', driftX: '14px', opacity: 0.65 },
    { left: '26%', top: '82%', size: 3, color: '#c4b5fd', dur: '12s', delay: '1.8s', driftX: '-10px', opacity: 0.55 },
    { left: '44%', top: '72%', size: 3, color: '#ffffff', dur: '9s', delay: '0.7s', driftX: '8px', opacity: 0.5 },
    { left: '62%', top: '84%', size: 4, color: '#34d399', dur: '11s', delay: '2.4s', driftX: '16px', opacity: 0.6 },
    { left: '78%', top: '74%', size: 3, color: '#ddd6fe', dur: '10.5s', delay: '1.1s', driftX: '-12px', opacity: 0.62 },
    { left: '88%', top: '64%', size: 4, color: '#a7f3d0', dur: '13s', delay: '3.1s', driftX: '-14px', opacity: 0.45 },
    { left: '18%', top: '28%', size: 3, color: '#c4b5fd', dur: '11.5s', delay: '2.0s', driftX: '10px', opacity: 0.42 },
    { left: '72%', top: '26%', size: 3, color: '#6ee7b7', dur: '9.5s', delay: '0.4s', driftX: '-8px', opacity: 0.5 },
];

function OpenBookArtwork() {
    return (
        <div className="suhba-3d-viewport" aria-hidden="true">
            <div className="suhba-3d-float">
                {/* Soft rising spine light cone */}
                <div className="suhba-spine-aurora" />

                {/* Floating 3D-style hardcover editorial spread */}
                <div className="suhba-3d-book">
                    {/* Obsidian-emerald hardcover backing board */}
                    <div className="suhba-cover-board" />
                    {/* Multi-layered paper thickness edge */}
                    <div className="suhba-pages-thickness" />
                    {/* Woven satin bookmark ribbon */}
                    <div className="suhba-bookmark-ribbon" />

                    {/* Double open pearl-ivory spread */}
                    <div className="suhba-open-spread">
                        {/* Left Editorial Page */}
                        <div className="suhba-folio-page suhba-folio-left">
                            <div className="flex items-center justify-between">
                                <span className="h-[2px] w-7 sm:w-9 rounded-full bg-emerald-600/70" />
                                <span className="w-2 h-2 rounded-full border border-purple-500/50" />
                            </div>

                            <div className="my-auto flex flex-col items-center gap-2 sm:gap-2.5 lg:gap-3.5 px-1">
                                {/* Miniature architectural arch emblem on left page */}
                                <div className="relative w-11 h-11 sm:w-14 sm:h-14 lg:w-20 lg:h-20 rounded-full bg-gradient-to-br from-purple-100 via-white to-emerald-50 border border-purple-300/60 shadow-inner flex items-center justify-center">
                                    <Image
                                        src="/logo.png"
                                        alt=""
                                        width={72}
                                        height={72}
                                        className="w-7 h-7 sm:w-9 sm:h-9 lg:w-13 lg:h-13 object-contain opacity-90 select-none"
                                    />
                                </div>
                                <div className="w-full space-y-1.5 lg:space-y-2 pt-0.5">
                                    <div className="h-[3px] lg:h-[4px] w-4/5 mx-auto rounded-full bg-slate-800/75" />
                                    <div className="h-[2px] w-3/5 mx-auto rounded-full bg-emerald-600/55" />
                                </div>
                            </div>

                            <div className="space-y-1.5 lg:space-y-2">
                                <div className="h-[1.5px] w-full rounded-full bg-slate-300" />
                                <div className="h-[1.5px] w-5/6 rounded-full bg-slate-300/80" />
                                <div className="h-[1.5px] w-2/3 rounded-full bg-slate-200" />
                            </div>
                        </div>

                        {/* Right Editorial Page */}
                        <div className="suhba-folio-page suhba-folio-right">
                            <div className="flex items-center justify-between">
                                <span className="h-[2px] w-10 lg:w-14 rounded-full bg-purple-500/45" />
                                <span className="h-[2px] w-4 lg:w-6 rounded-full bg-slate-300" />
                            </div>

                            {/* Abstract editorial feature spread block */}
                            <div className="my-auto flex flex-col gap-2 sm:gap-2.5 lg:gap-3.5">
                                <div className="relative w-full h-11 sm:h-14 lg:h-22 rounded-md overflow-hidden bg-gradient-to-br from-[#061826] via-[#0b3b38] to-[#3b1d6a] border border-emerald-500/20 shadow-sm flex items-end justify-center">
                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(110,231,183,0.42),transparent_62%)]" />
                                    <svg
                                        viewBox="0 0 120 48"
                                        className="relative w-full h-4/5 opacity-80"
                                        fill="none"
                                    >
                                        <path
                                            d="M16 48C38 22 50 18 60 12C70 18 82 22 104 48"
                                            stroke="#a7f3d0"
                                            strokeWidth="1.2"
                                            strokeOpacity="0.85"
                                        />
                                        <circle cx="60" cy="18" r="3" fill="#ddd6fe" fillOpacity="0.85" />
                                        <path d="M0 44Q60 32 120 44" stroke="#c4b5fd" strokeWidth="0.9" strokeOpacity="0.55" />
                                    </svg>
                                </div>

                                <div className="grid grid-cols-2 gap-2 lg:gap-3">
                                    <div className="space-y-1 lg:space-y-1.5">
                                        <div className="h-[2px] w-full rounded-full bg-slate-400/80" />
                                        <div className="h-[1.5px] w-5/6 rounded-full bg-slate-300" />
                                        <div className="h-[1.5px] w-4/5 rounded-full bg-slate-300/80" />
                                    </div>
                                    <div className="space-y-1 lg:space-y-1.5">
                                        <div className="h-[2px] w-full rounded-full bg-slate-400/80" />
                                        <div className="h-[1.5px] w-3/4 rounded-full bg-slate-300" />
                                        <div className="h-[1.5px] w-5/6 rounded-full bg-slate-300/80" />
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="h-3 lg:h-4 w-[2px] rounded-full bg-emerald-500/70" />
                                <div className="flex-1 space-y-1">
                                    <div className="h-[1.5px] w-full rounded-full bg-slate-300" />
                                    <div className="h-[1.5px] w-3/5 rounded-full bg-slate-200" />
                                </div>
                            </div>
                        </div>

                        {/* Living gently turning translucent sheet */}
                        <div className="suhba-turning-sheet" />

                        {/* Deep center binding shadow */}
                        <div className="suhba-spine-gutter" />
                    </div>
                </div>

                {/* Soft pedestal reflection */}
                <div className="suhba-pedestal-shadow" />
            </div>
        </div>
    );
}

function isExcludedRoute(pathname: string | null | undefined): boolean {
    if (!pathname) return false;
    return isPortalPath(pathname) || pathname === '/portal' || pathname.startsWith('/portal/');
}

export default function InaugurationOverlay() {
    const pathname = usePathname();
    const isExcluded = isExcludedRoute(pathname);
    // Pure in-memory state: appears on every fresh visit and page refresh,
    // persists as 'dismissed' across internal client-side SPA navigations.
    const [phase, setPhase] = useState<'visible' | 'exiting' | 'dismissed'>('visible');
    const exitTimerRef = useRef<number | null>(null);
    const hasTriggeredRef = useRef(false);
    const ctaRef = useRef<HTMLButtonElement | null>(null);

    const shouldShow = !isExcluded && phase !== 'dismissed';

    useEffect(() => {
        if (!shouldShow || phase !== 'visible') return;
        ctaRef.current?.focus({ preventScroll: true });
    }, [shouldShow, phase]);

    useEffect(() => {
        if (!shouldShow) return;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = prevOverflow;
        };
    }, [shouldShow]);

    useEffect(() => {
        return () => {
            if (exitTimerRef.current !== null) {
                window.clearTimeout(exitTimerRef.current);
            }
        };
    }, []);

    const handleEnter = useCallback(() => {
        if (hasTriggeredRef.current) return;
        hasTriggeredRef.current = true;
        setPhase('exiting');

        const prefersReduced =
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        exitTimerRef.current = window.setTimeout(
            () => setPhase('dismissed'),
            prefersReduced ? REDUCED_EXIT_MS : EXIT_DURATION_MS
        );
    }, []);

    if (!shouldShow) return null;

    const isExiting = phase === 'exiting';

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="SUHBA Digital Magazine Official Launch"
            lang="en"
            dir="ltr"
            className={`suhba-intro-root font-outfit ${isExiting ? 'is-exiting' : ''}`}
        >
            {/* Full-Screen Double-Folio Unfolding Backdrop */}
            <div className="suhba-curtain-stage" aria-hidden="true">
                <div className="suhba-curtain-leaf suhba-curtain-left">
                    <div className="suhba-luxury-grid" />
                    <div className="absolute inset-y-4 left-4 sm:inset-y-6 sm:left-6 lg:inset-y-8 lg:left-8 right-0 border-y border-l border-white/[0.08] rounded-l-3xl" />
                    <div className="absolute top-4 left-4 sm:top-6 sm:left-6 lg:top-8 lg:left-8 w-7 h-7 border-t-2 border-l-2 border-emerald-400/55 rounded-tl-2xl" />
                    <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 lg:bottom-8 lg:left-8 w-7 h-7 border-b-2 border-l-2 border-purple-400/50 rounded-bl-2xl" />
                </div>

                <div className="suhba-curtain-leaf suhba-curtain-right">
                    <div className="suhba-luxury-grid" />
                    <div className="absolute inset-y-4 right-4 sm:inset-y-6 sm:right-6 lg:inset-y-8 lg:right-8 left-0 border-y border-r border-white/[0.08] rounded-r-3xl" />
                    <div className="absolute top-4 right-4 sm:top-6 sm:right-6 lg:top-8 lg:right-8 w-7 h-7 border-t-2 border-r-2 border-purple-400/50 rounded-tr-2xl" />
                    <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 lg:bottom-8 lg:right-8 w-7 h-7 border-b-2 border-r-2 border-emerald-400/55 rounded-br-2xl" />
                </div>

                <div className="suhba-light-bloom" />
                <div className="suhba-spine-light" />
            </div>

            {/* Atmospheric soft light orbs */}
            <div
                aria-hidden="true"
                className={`suhba-ambient-orb -top-28 left-[14%] w-[420px] h-[420px] z-10 transition-opacity duration-300 ${isExiting ? '!opacity-0' : ''}`}
                style={{
                    background: 'radial-gradient(circle, rgba(16,185,129,0.18) 0%, transparent 70%)',
                }}
            />
            <div
                aria-hidden="true"
                className={`suhba-ambient-orb bottom-[-140px] right-[12%] w-[460px] h-[460px] z-10 transition-opacity duration-300 ${isExiting ? '!opacity-0' : ''}`}
                style={{
                    background: 'radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)',
                    animationDelay: '-5s',
                }}
            />

            {/* Floating subtle luminous particles */}
            <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-300 ${isExiting ? 'opacity-0' : 'opacity-100'}`}
            >
                {ATMOSPHERIC_MOTES.map((mote, i) => (
                    <span
                        key={i}
                        className="suhba-mote"
                        style={
                            {
                                left: mote.left,
                                top: mote.top,
                                width: `${mote.size}px`,
                                height: `${mote.size}px`,
                                backgroundColor: mote.color,
                                boxShadow: `0 0 10px ${mote.color}`,
                                '--mote-dur': mote.dur,
                                '--mote-delay': mote.delay,
                                '--mote-x': mote.driftX,
                                '--mote-op': mote.opacity,
                            } as CSSProperties
                        }
                    />
                ))}
            </div>

            {/* Top & bottom gilded edge accent hairlines */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-px z-20 bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 inset-x-0 h-px z-20 bg-gradient-to-r from-transparent via-purple-400/45 to-transparent"
            />

            {/* Art-Directed Responsive Composition:
                - Desktop (lg+): Cinematic two-column editorial spread
                - Mobile (< lg): Tailored centered theatrical showcase */}
            <div className="relative z-20 w-full h-[100dvh] overflow-y-auto overflow-x-hidden overscroll-contain flex">
                <div className="my-auto mx-auto w-full max-w-7xl px-6 sm:px-10 lg:px-14 xl:px-16 py-5 sm:py-10 lg:py-12">
                    <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 sm:gap-9 lg:gap-12">
                        {/* Left Column (Desktop) / Unified Stack (Mobile) — Editorial Identity & Portal */}
                        <div className="suhba-copy-column lg:col-span-6 xl:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
                            {/* Official Inauguration Pill */}
                            <div className="suhba-reveal suhba-reveal-d1 inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.045] border border-emerald-400/30 shadow-[0_0_24px_rgba(16,185,129,0.16)] backdrop-blur-md">
                                <span
                                    aria-hidden="true"
                                    className="suhba-status-dot w-2 h-2 rounded-full bg-emerald-400 shrink-0"
                                />
                                <Sparkles className="w-3.5 h-3.5 text-purple-300 shrink-0" aria-hidden="true" />
                                <span className="font-poppins text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.26em] text-emerald-200 whitespace-nowrap">
                                    OFFICIALLY INAUGURATED
                                </span>
                            </div>

                            {/* SUHBA Logo Seal + Brand Masthead */}
                            <div className="suhba-reveal-logo mt-4 sm:mt-6 lg:mt-8 flex flex-col lg:flex-row items-center gap-2.5 sm:gap-4 lg:gap-5">
                                <div className="relative flex items-center justify-center shrink-0">
                                    {/* Subtle rotating orbital hairline arc */}
                                    <div
                                        aria-hidden="true"
                                        className="suhba-logo-orbit absolute -inset-2 rounded-full border border-dashed border-emerald-300/30"
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="absolute -inset-3 rounded-full opacity-75 pointer-events-none"
                                        style={{
                                            background:
                                                'radial-gradient(circle, rgba(139,92,246,0.34) 0%, rgba(16,185,129,0.22) 52%, transparent 74%)',
                                        }}
                                    />
                                    <div className="relative w-[68px] h-[68px] sm:w-[88px] sm:h-[88px] lg:w-[96px] lg:h-[96px] rounded-full bg-white p-2 sm:p-2.5 ring-2 ring-purple-400/45 shadow-[0_14px_40px_rgba(0,0,0,0.52),0_0_30px_rgba(139,92,246,0.26)] flex items-center justify-center">
                                        <Image
                                            src="/logo.png"
                                            alt="SUHBA Official Logo"
                                            width={96}
                                            height={96}
                                            priority
                                            className="w-full h-full object-contain select-none"
                                        />
                                    </div>
                                </div>

                                <div className="flex flex-col items-center lg:items-start">
                                    <p className="font-poppins font-extrabold text-[clamp(2.1rem,5.2vw,3.55rem)] leading-[0.98] tracking-[0.2em] pl-[0.2em] lg:pl-0 text-transparent bg-clip-text bg-gradient-to-b from-white via-emerald-50 to-emerald-200/85 drop-shadow-[0_6px_26px_rgba(16,185,129,0.22)]">
                                        SUHBA
                                    </p>
                                    <div className="mt-1.5 flex items-center gap-2.5">
                                        <span
                                            aria-hidden="true"
                                            className="hidden lg:block h-px w-8 bg-gradient-to-r from-emerald-400/80 to-purple-400/70"
                                        />
                                        <span className="font-outfit font-semibold text-[11px] sm:text-xs tracking-[0.34em] pl-[0.34em] lg:pl-0 uppercase text-purple-200/90 whitespace-nowrap">
                                            DIGITAL MAGAZINE
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Mobile-Only Sculpted 3D Open-Book Showcase positioned between masthead and headline */}
                            <div className="suhba-reveal suhba-reveal-d2 suhba-book-hero-stage lg:hidden my-4 sm:my-8 pb-3 sm:pb-5 flex items-center justify-center w-full">
                                <OpenBookArtwork />
                            </div>

                            {/* Primary Editorial Headline */}
                            <h2 className="suhba-reveal suhba-reveal-d3 mt-1 lg:mt-8 font-poppins font-semibold text-white text-[clamp(1.42rem,3.7vw,3.05rem)] leading-[1.15] tracking-[-0.02em] text-balance max-w-xl drop-shadow-[0_4px_24px_rgba(0,0,0,0.48)]">
                                A New Chapter in Digital Reading Begins!
                            </h2>

                            {/* Supporting Description */}
                            <p className="suhba-reveal suhba-reveal-d4 mt-2.5 sm:mt-4 font-outfit font-normal text-slate-300/90 text-[clamp(0.9rem,1.28vw,1.15rem)] leading-[1.6] max-w-lg text-balance">
                                Explore a world of knowledge, creativity and inspiring ideas.
                            </p>

                            {/* Signature Luxury Entrance Portal Button */}
                            <div className="suhba-reveal suhba-reveal-d5 mt-5 sm:mt-8 lg:mt-10 w-full sm:w-auto flex justify-center lg:justify-start">
                                <div className="suhba-portal-wrap w-full sm:w-auto">
                                    <button
                                        ref={ctaRef}
                                        type="button"
                                        onClick={handleEnter}
                                        disabled={isExiting}
                                        className="suhba-portal-btn group w-full sm:w-auto pl-7 sm:pl-9 pr-2.5 sm:pr-3 py-2 font-poppins text-[12px] sm:text-[13px] font-semibold uppercase tracking-[0.18em] cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#040916] disabled:cursor-default"
                                    >
                                        <span className="relative z-10 whitespace-nowrap">
                                            ENTER THE MAGAZINE
                                        </span>
                                        <span
                                            aria-hidden="true"
                                            className="relative z-10 w-10 h-10 rounded-full bg-white/16 border border-white/25 flex items-center justify-center shrink-0 transition-all duration-300 group-hover:bg-white/24 group-hover:translate-x-0.5"
                                        >
                                            <ArrowRight className="w-4 h-4 text-white transition-transform duration-300 group-hover:translate-x-0.5" />
                                        </span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Right Column (Desktop Only) — Cinematic 3D Open-Book Launch Pedestal */}
                        <div className="suhba-reveal suhba-reveal-d3 suhba-book-hero-stage hidden lg:flex lg:col-span-6 xl:col-span-6 items-center justify-center py-10">
                            <OpenBookArtwork />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
