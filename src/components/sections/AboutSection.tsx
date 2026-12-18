'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useSiteSettings } from '@/lib/providers/site-settings-provider';
import type { AboutConfig } from '@/lib/website-cms';

const AboutSection = ({ initialConfig }: { initialConfig?: AboutConfig }) => {
    const { aboutConfig: ctxAbout } = useSiteSettings();
    const content = initialConfig || ctxAbout;

    if (content.visible === false) return null;

    const imageSrc = content.image || '/img/4.webp';

    return (
        <section className="relative py-24 md:py-32 bg-background overflow-hidden">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none -translate-y-1/2 translate-x-1/2" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-start">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="space-y-8 lg:sticky lg:top-24"
                    >
                        <div className="space-y-2">
                            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-wide text-foreground leading-[1.3]">
                                {content.title} <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-emerald-400 dark:from-emerald-500 dark:to-emerald-300">
                                    {content.highlight}
                                </span>
                            </h2>
                        </div>

                        <p className="text-lg text-muted-foreground leading-[1.9] font-normal max-w-xl">
                            {content.description}
                        </p>

                        <div className="space-y-6 pt-4 border-t border-border/40">
                            {content.features.map((item, idx) => (
                                <div key={idx} className="flex items-center gap-4 group">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/30 group-hover:bg-emerald-500 transition-colors" />
                                    <div>
                                        <h4 className="font-medium text-foreground">{item.title}</h4>
                                        <p className="text-sm text-muted-foreground">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Link
                            href={content.ctaUrl || '/suffa'}
                            className="group mt-8 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-foreground hover:text-emerald-600 transition-colors"
                        >
                            {content.ctaText || 'മുഴുവൻ ചരിത്രവും വായിക്കുക'}
                            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="relative pt-12 lg:pt-0"
                    >
                        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-slate-100 dark:bg-slate-900">
                            <Image
                                src={imageSrc}
                                alt="About SUHBA"
                                fill
                                unoptimized={imageSrc.startsWith('http')}
                                className="object-cover grayscale hover:grayscale-0 transition-all duration-700 ease-in-out scale-100 hover:scale-105"
                            />

                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />

                            <div className="absolute bottom-0 left-0 right-0 p-8 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-white/10 bg-black/20 backdrop-blur-md">
                                {content.stats.map((stat, idx) => (
                                    <div key={idx} className="text-center sm:text-left">
                                        <p className="text-3xl font-bold text-white tracking-tight">{stat.value}</p>
                                        <p className="text-xs text-white/60 uppercase tracking-wider font-medium mt-1">{stat.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default AboutSection;
