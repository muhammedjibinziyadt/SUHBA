import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { HomeSectionItem } from '@/lib/website-cms';

export default function CustomHomeSection({ section }: { section: HomeSectionItem }) {
    if (section.enabled === false) return null;

    return (
        <section
            style={section.backgroundColor ? { backgroundColor: section.backgroundColor } : undefined}
            className="relative py-20 bg-background overflow-hidden border-t border-border/40"
        >
            {section.backgroundImage && (
                <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={section.backgroundImage}
                        alt={section.title}
                        className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
                    />
                </>
            )}

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className={`grid ${section.image ? 'lg:grid-cols-2 gap-12 items-center' : 'max-w-3xl mx-auto text-center'}`}>
                    <div className="space-y-4">
                        {section.subtitle && (
                            <span className="text-xs font-bold uppercase tracking-widest text-emerald-500 block">
                                {section.subtitle}
                            </span>
                        )}
                        <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
                            {section.title}
                        </h2>
                        {section.description && (
                            <p className="text-base text-muted-foreground leading-relaxed whitespace-pre-line">
                                {section.description}
                            </p>
                        )}
                        {section.buttonText && (
                            <div className="pt-2">
                                <Link
                                    href={section.buttonUrl || '/magazine'}
                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
                                >
                                    <span>{section.buttonText}</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        )}
                    </div>

                    {section.image && (
                        <div className="rounded-2xl overflow-hidden border border-border/50 shadow-xl">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={section.image} alt={section.title} className="w-full h-auto object-cover" />
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
