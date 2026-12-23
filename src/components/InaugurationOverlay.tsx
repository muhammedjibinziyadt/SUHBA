'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowRight, Sparkles } from 'lucide-react';
import './InaugurationOverlay.css';

const SESSION_KEY = 'suhba_inauguration_seen_v1';
const LAUNCH_ATTR = 'data-suhba-launch';
const EXIT_DURATION_MS = 1440;
const REDUCED_EXIT_MS = 280;

function isPreviewRequested(): boolean {
    try {
        const params = new URLSearchParams(window.location.search);
        return params.get('inauguration') === 'preview' || params.get('launch') === 'preview';
    } catch {
        return false;
    }
}

function clearPreviewParams(): void {
    try {
        const url = new URL(window.location.href);
        if (url.searchParams.has('inauguration') || url.searchParams.has('launch')) {
            url.searchParams.delete('inauguration');
            url.searchParams.delete('launch');
            const cleanUrl = `${url.pathname}${url.search}${url.hash}`;
            window.history.replaceState(window.history.state, '', cleanUrl);
        }
    } catch {
        // Ignore history restrictions
    }
}

export default function InaugurationOverlay() {
    const [phase, setPhase] = useState<'visible' | 'exiting' | 'dismissed'>('visible');
    const exitTimerRef = useRef<number | null>(null);
    const hasTriggeredRef = useRef(false);
    const ctaRef = useRef<HTMLButtonElement | null>(null);

    useEffect(() => {
        const preview = isPreviewRequested();

        if (preview) {
            document.documentElement.removeAttribute(LAUNCH_ATTR);
            return;
        }

        try {
            if (window.sessionStorage.getItem(SESSION_KEY) === '1') {
                document.documentElement.setAttribute(LAUNCH_ATTR, 'seen');
                const raf = window.requestAnimationFrame(() => setPhase('dismissed'));
                return () => window.cancelAnimationFrame(raf);
            }
        } catch {
            // If sessionStorage is blocked, gracefully allow one-time entry
        }
    }, []);

    useEffect(() => {
        if (phase === 'visible') {
            ctaRef.current?.focus({ preventScroll: true });
        }
    }, [phase]);

    useEffect(() => {
        if (phase === 'dismissed') return;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = prevOverflow;
        };
    }, [phase]);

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

        try {
            window.sessionStorage.setItem(SESSION_KEY, '1');
        } catch {
            // Ignore storage quota / privacy mode errors
        }

        clearPreviewParams();
        setPhase('exiting');

        const prefersReduced =
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        exitTimerRef.current = window.setTimeout(
            () => {
                document.documentElement.setAttribute(LAUNCH_ATTR, 'seen');
                setPhase('dismissed');
            },
            prefersReduced ? REDUCED_EXIT_MS : EXIT_DURATION_MS
        );
    }, []);

    if (phase === 'dismissed') return null;

    const isExiting = phase === 'exiting';

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="SUHBA Digital Magazine Official Inauguration"
            lang="en"
            dir="ltr"
            className={`suhba-inauguration-root font-outfit ${isExiting ? 'is-exiting' : ''}`}
        >
            {/* Unfolding Double-Page Folio Backdrop */}
            <div className="suhba-book-stage" aria-hidden="true">
                {/* Left folio leaf */}
                <div className="suhba-book-leaf suhba-book-leaf-left">
                    <div className="suhba-leaf-pattern" />
                    {/* Left editorial margin frame */}
                    <div className="absolute inset-y-4 left-4 sm:inset-y-6 sm:left-6 md:inset-y-8 md:left-8 right-0 border-y border-l border-white/[0.08] rounded-l-2xl pointer-events-none" />
                    {/* Delicate left corner flourishes */}
                    <div className="absolute top-4 left-4 sm:top-6 sm:left-6 md:top-8 md:left-8 w-6 h-6 border-t-2 border-l-2 border-emerald-400/55 rounded-tl-xl pointer-events-none" />
                    <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 md:bottom-8 md:left-8 w-6 h-6 border-b-2 border-l-2 border-purple-400/50 rounded-bl-xl pointer-events-none" />
                </div>

                {/* Right folio leaf */}
                <div className="suhba-book-leaf suhba-book-leaf-right">
                    <div className="suhba-leaf-pattern" />
                    {/* Right editorial margin frame */}
                    <div className="absolute inset-y-4 right-4 sm:inset-y-6 sm:right-6 md:inset-y-8 md:right-8 left-0 border-y border-r border-white/[0.08] rounded-r-2xl pointer-events-none" />
                    {/* Delicate right corner flourishes */}
                    <div className="absolute top-4 right-4 sm:top-6 sm:right-6 md:top-8 md:right-8 w-6 h-6 border-t-2 border-r-2 border-purple-400/50 rounded-tr-xl pointer-events-none" />
                    <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 md:bottom-8 md:right-8 w-6 h-6 border-b-2 border-r-2 border-emerald-400/55 rounded-br-xl pointer-events-none" />
                </div>

                {/* Soft bloom & spine flare revealed during book opening */}
                <div className="suhba-opening-veil" />
                <div className="suhba-spine-flare" />
            </div>

            {/* Subtle top hairline shimmer */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-emerald-400/45 to-transparent"
            />
            {/* Subtle bottom hairline shimmer */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent"
            />

            {/* Soft ambient back-glow centered behind logo & headline */}
            <div
                aria-hidden="true"
                className={`pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] sm:w-[540px] sm:h-[420px] rounded-full z-10 transition-opacity duration-300 ${isExiting ? 'opacity-0' : 'opacity-80'}`}
                style={{
                    background:
                        'radial-gradient(circle, rgba(16,185,129,0.14) 0%, rgba(139,92,246,0.12) 45%, transparent 72%)',
                }}
            />

            {/* Main Centered Editorial Composition */}
            <div className="suhba-content-layer relative z-20 flex flex-col items-center w-full max-w-4xl max-h-[100dvh] overflow-y-auto overflow-x-hidden overscroll-contain px-6 sm:px-10 py-6 sm:py-10 text-center">
                <div className="relative my-auto flex flex-col items-center gap-4 sm:gap-5 md:gap-6 w-full">
                    {/* Official Launch Status Badge */}
                    <div className="suhba-enter suhba-enter-delay-1 inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.04] border border-emerald-400/30 shadow-[0_0_24px_rgba(16,185,129,0.14)] backdrop-blur-sm">
                        <span
                            aria-hidden="true"
                            className="suhba-status-dot w-2 h-2 rounded-full bg-emerald-400 shrink-0"
                        />
                        <Sparkles className="w-3.5 h-3.5 text-purple-300 shrink-0" aria-hidden="true" />
                        <span className="font-poppins text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-200 whitespace-nowrap">
                            OFFICIALLY INAUGURATED
                        </span>
                    </div>

                    {/* Official Brand Medallion & Masthead */}
                    <div className="suhba-enter suhba-enter-delay-2 flex flex-col items-center">
                        <div className="relative flex items-center justify-center mb-3.5 sm:mb-4">
                            {/* Ambient purple/emerald glow ring */}
                            <div
                                aria-hidden="true"
                                className="suhba-medallion-halo absolute -inset-3 rounded-full"
                                style={{
                                    background:
                                        'radial-gradient(circle, rgba(139,92,246,0.32) 0%, rgba(16,185,129,0.22) 52%, transparent 74%)',
                                }}
                            />
                            {/* Fine architectural outer orbit ring */}
                            <div
                                aria-hidden="true"
                                className="absolute -inset-2 rounded-full border border-white/15"
                            />
                            {/* White circular porcelain seal housing official SUHBA logo */}
                            <div className="relative w-[84px] h-[84px] sm:w-[100px] sm:h-[100px] md:w-[114px] md:h-[114px] rounded-full bg-white p-2.5 sm:p-3 flex items-center justify-center ring-2 ring-purple-400/40 shadow-[0_14px_40px_rgba(0,0,0,0.48),0_0_28px_rgba(139,92,246,0.25)]">
                                <Image
                                    src="/logo.png"
                                    alt="SUHBA Official Logo"
                                    width={114}
                                    height={114}
                                    priority
                                    className="w-full h-full object-contain select-none"
                                />
                            </div>
                        </div>

                        <p className="font-poppins font-extrabold text-[clamp(2rem,5.2vw,3.55rem)] leading-[1.02] tracking-[0.2em] pl-[0.2em] text-transparent bg-clip-text bg-gradient-to-b from-white via-emerald-50 to-emerald-200/85 drop-shadow-[0_4px_24px_rgba(16,185,129,0.22)]">
                            SUHBA
                        </p>

                        <div className="mt-1.5 sm:mt-2 flex items-center gap-3 w-full justify-center">
                            <span aria-hidden="true" className="h-px w-8 sm:w-14 bg-gradient-to-r from-transparent to-emerald-400/60" />
                            <span className="font-outfit font-semibold text-[10px] sm:text-xs md:text-[13px] uppercase tracking-[0.34em] pl-[0.34em] text-purple-200/90 whitespace-nowrap">
                                DIGITAL MAGAZINE
                            </span>
                            <span aria-hidden="true" className="h-px w-8 sm:w-14 bg-gradient-to-l from-transparent to-purple-400/60" />
                        </div>
                    </div>

                    {/* Minimal Open-Book Literary Motif */}
                    <div
                        aria-hidden="true"
                        className="suhba-enter suhba-enter-delay-3 suhba-book-motif flex items-center justify-center my-0.5"
                    >
                        <svg
                            viewBox="0 0 220 56"
                            className="w-[150px] sm:w-[190px] md:w-[216px] h-auto opacity-85"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <defs>
                                <linearGradient id="suhbaBookStroke" x1="0" y1="0" x2="220" y2="0" gradientUnits="userSpaceOnUse">
                                    <stop offset="0%" stopColor="#34d399" stopOpacity="0.2" />
                                    <stop offset="48%" stopColor="#6ee7b7" stopOpacity="0.88" />
                                    <stop offset="52%" stopColor="#c4b5fd" stopOpacity="0.88" />
                                    <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.2" />
                                </linearGradient>
                                <linearGradient id="suhbaBookFill" x1="110" y1="6" x2="110" y2="48" gradientUnits="userSpaceOnUse">
                                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.14" />
                                    <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.03" />
                                </linearGradient>
                            </defs>
                            {/* Open spread pages */}
                            <path
                                d="M22 40C52 30 84 31 110 45C136 31 168 30 198 40V16C168 7 136 9 110 23C84 9 52 7 22 16V40Z"
                                fill="url(#suhbaBookFill)"
                                stroke="url(#suhbaBookStroke)"
                                strokeWidth="1.25"
                                strokeLinejoin="round"
                            />
                            {/* Center binding spine */}
                            <path d="M110 23V45" stroke="#ecfdf5" strokeOpacity="0.65" strokeWidth="1.1" />
                            {/* Lower hardcover silhouette */}
                            <path
                                d="M14 45C48 34 83 36 110 50C137 36 172 34 206 45"
                                stroke="url(#suhbaBookStroke)"
                                strokeWidth="1"
                                strokeOpacity="0.65"
                                strokeLinecap="round"
                            />
                            {/* Abstract editorial text lines */}
                            <path d="M38 22C58 17 77 18 94 24" stroke="#d1fae5" strokeOpacity="0.34" strokeWidth="0.9" strokeLinecap="round" />
                            <path d="M38 29C58 24 77 25 94 31" stroke="#d1fae5" strokeOpacity="0.24" strokeWidth="0.9" strokeLinecap="round" />
                            <path d="M126 24C143 18 162 17 182 22" stroke="#ddd6fe" strokeOpacity="0.34" strokeWidth="0.9" strokeLinecap="round" />
                            <path d="M126 31C143 25 162 24 182 29" stroke="#ddd6fe" strokeOpacity="0.24" strokeWidth="0.9" strokeLinecap="round" />
                            {/* Central diamond spark above spine */}
                            <path d="M110 5L112.4 10.6L118 13L112.4 15.4L110 21L107.6 15.4L102 13L107.6 10.6L110 5Z" fill="#a7f3d0" fillOpacity="0.72" />
                        </svg>
                    </div>

                    {/* Primary Launch Headline & Supporting Message */}
                    <div className="suhba-enter suhba-enter-delay-4 space-y-3 sm:space-y-3.5 max-w-3xl">
                        <h2 className="font-poppins font-semibold text-white text-[clamp(1.42rem,3.6vw,2.75rem)] leading-[1.2] tracking-[-0.015em] text-balance drop-shadow-[0_2px_20px_rgba(0,0,0,0.45)]">
                            A New Chapter in Digital Reading Begins!
                        </h2>
                        <p className="font-outfit font-normal text-slate-300/90 text-[clamp(0.92rem,1.4vw,1.14rem)] leading-[1.6] max-w-xl mx-auto text-balance">
                            Explore a world of knowledge, creativity and inspiring ideas.
                        </p>
                    </div>

                    {/* Most Prominent CTA Button */}
                    <div className="suhba-enter suhba-enter-delay-5 pt-2 sm:pt-3">
                        <button
                            ref={ctaRef}
                            type="button"
                            onClick={handleEnter}
                            disabled={isExiting}
                            className="suhba-cta-btn group inline-flex items-center justify-center gap-3 px-7 sm:px-9 md:px-10 py-3.5 sm:py-4 rounded-full font-poppins text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-white cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050b18] disabled:cursor-default"
                        >
                            <span className="relative z-10">ENTER THE MAGAZINE</span>
                            <ArrowRight
                                className="relative z-10 w-4 h-4 sm:w-[18px] sm:h-[18px] transition-transform duration-200 group-hover:translate-x-1"
                                aria-hidden="true"
                            />
                        </button>
                    </div>

                    {/* Closing Tagline */}
                    <div className="suhba-enter suhba-enter-delay-6 pt-3 sm:pt-4 flex flex-col items-center gap-2.5">
                        <span
                            aria-hidden="true"
                            className="block w-16 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
                        />
                        <p className="font-outfit text-[12px] sm:text-[13px] md:text-sm tracking-[0.1em] text-slate-300/80">
                            Where Knowledge Meets Creativity.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
