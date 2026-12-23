'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSiteSettings } from '@/lib/providers/site-settings-provider';
import type { HeroConfig } from '@/lib/website-cms';

const HeroSection = ({ initialConfig }: { initialConfig?: HeroConfig }) => {
    const { heroConfig: ctxHero } = useSiteSettings();
    const config = initialConfig || ctxHero;
    const [slideIdx, setSlideIdx] = useState(0);

    if (config.visible === false) return null;

    const slides = Array.isArray(config.slides) && config.slides.length > 0 ? config.slides : null;
    const activeSlide = slides ? slides[slideIdx % slides.length] : null;

    const bgSrc = activeSlide?.image || config.backgroundImage || '/images/hero-bg.jpg';
    const alignClass =
        config.textAlignment === 'left'
            ? 'text-left items-start'
            : config.textAlignment === 'right'
            ? 'text-right items-end'
            : 'text-center items-center';

    const showSideImage = Boolean(config.mainImage && config.imagePosition !== 'background');

    return (
        <section className="font-outfit relative min-h-screen flex flex-col justify-center items-center bg-background overflow-hidden selection:bg-emerald-500/20">
            <Image
                src={bgSrc}
                alt="SUHBA Background"
                fill
                priority
                sizes="100vw"
                unoptimized={bgSrc.startsWith('http')}
                className="object-cover object-center opacity-70 dark:opacity-55 pointer-events-none select-none"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background/45 via-background/25 to-background/95 pointer-events-none" />

            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

            <div className="container px-4 md:px-6 relative z-10 flex flex-col lg:flex-row items-center justify-center gap-10">
                {showSideImage && config.imagePosition === 'left' && (
                    <div className="w-full max-w-md aspect-[4/3] relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={config.mainImage} alt={config.mainTitle} className="w-full h-full object-cover" />
                    </div>
                )}

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className={`space-y-6 max-w-5xl mx-auto drop-shadow-[0_2px_16px_rgba(0,0,0,0.35)] flex flex-col ${alignClass}`}
                >
                    {config.featuredMagazineLabel && (
                        <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-xs font-semibold text-emerald-400">
                            {config.featuredMagazineLabel}
                        </span>
                    )}

                    <div className="space-y-3">
                        <h2 className="text-3xl sm:text-4xl md:text-[42px] font-medium text-emerald-600/80 dark:text-emerald-400/80 font-arabic tracking-wide">
                            {config.arabicTitle || 'صحبة'}
                        </h2>
                        <h1 className="font-poppins text-6xl sm:text-8xl md:text-[136px] lg:text-[176px] font-black tracking-tight leading-[0.95] text-transparent bg-clip-text bg-gradient-to-b from-foreground to-foreground/60">
                            {activeSlide?.title || config.mainTitle || 'SUHBA'}
                        </h1>
                    </div>

                    <div className={`max-w-5xl space-y-1 ${config.textAlignment === 'left' ? 'text-left' : config.textAlignment === 'right' ? 'text-right' : 'mx-auto text-center'}`}>
                        <p className="font-poppins text-[clamp(10px,2.8vw,22px)] font-bold tracking-normal uppercase text-foreground leading-tight whitespace-nowrap">
                            {activeSlide?.subtitle || config.subtitle}
                        </p>
                        <p className="font-poppins text-[clamp(10px,2.9vw,23px)] font-normal tracking-normal text-muted-foreground leading-tight whitespace-nowrap">
                            {activeSlide?.description || config.description}
                        </p>
                    </div>

                    {(activeSlide?.ctaText || config.primaryCtaText || config.secondaryCtaText) ? (
                        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                            {(activeSlide?.ctaText || config.primaryCtaText) && (
                                <Link
                                    href={activeSlide?.ctaUrl || config.primaryCtaUrl || '/magazine'}
                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shadow-lg transition-all"
                                >
                                    <span>{activeSlide?.ctaText || config.primaryCtaText}</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            )}
                            {config.secondaryCtaText && (
                                <Link
                                    href={config.secondaryCtaUrl || '/dars'}
                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 text-foreground text-sm font-semibold backdrop-blur-sm transition-all"
                                >
                                    <span>{config.secondaryCtaText}</span>
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-2.5 pt-5 sm:pt-7">
                            <Link
                                href="/magazine"
                                prefetch={true}
                                className="group inline-flex items-center justify-center gap-3 min-h-[50px] px-7 sm:px-9 py-3.5 rounded-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-poppins text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] border border-emerald-300/30 shadow-[0_14px_34px_-10px_rgba(16,185,129,0.58)] hover:shadow-[0_18px_40px_-8px_rgba(16,185,129,0.72)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                            >
                                <BookOpen className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0" aria-hidden="true" />
                                <span>EXPLORE THE MAGAZINE</span>
                                <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                            </Link>
                            <Link
                                href="/magazine/current-issue"
                                prefetch={true}
                                className="font-outfit text-[11px] sm:text-xs font-medium uppercase tracking-[0.2em] text-foreground/75 hover:text-emerald-600 dark:text-slate-300/85 dark:hover:text-emerald-400 underline-offset-4 hover:underline transition-colors"
                            >
                                READ OUR LATEST EDITION
                            </Link>
                        </div>
                    )}

                    {slides && slides.length > 1 && (
                        <div className="flex items-center gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)}
                                aria-label="Previous slide"
                                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-foreground cursor-pointer"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <span className="text-xs text-muted-foreground">
                                {(slideIdx % slides.length) + 1} / {slides.length}
                            </span>
                            <button
                                type="button"
                                onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
                                aria-label="Next slide"
                                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-foreground cursor-pointer"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </motion.div>

                {showSideImage && config.imagePosition === 'right' && (
                    <div className="w-full max-w-md aspect-[4/3] relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={config.mainImage} alt={config.mainTitle} className="w-full h-full object-cover" />
                    </div>
                )}
            </div>
        </section>
    );
};

export default HeroSection;
