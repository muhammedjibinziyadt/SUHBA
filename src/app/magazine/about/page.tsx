import Link from 'next/link';
import { Metadata } from 'next';
import { ArrowRight, BookOpen } from 'lucide-react';
import MagazineSubNav from '@/components/magazine/MagazineSubNav';
import { getMagazineSettings } from '@/lib/public-magazine-data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'About Magazine | SUHBA',
};

export default async function AboutMagazinePage() {
    const settings = await getMagazineSettings();

    return (
        <div className="min-h-screen bg-background text-foreground">
            <MagazineSubNav />
            <section className="py-12 sm:py-16">
                <div className="container mx-auto px-4 sm:px-6 max-w-4xl space-y-10">
                    <div className="text-center">
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold text-sm tracking-widest block mb-3">
                            {settings.organizationName}
                        </span>
                        <h1 className="text-3xl sm:text-5xl font-bold mb-6 leading-[1.3]">
                            {settings.magazineName}
                        </h1>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-10 space-y-6">
                        <div className="flex items-center gap-4">
                            <img
                                src={settings.magazineLogo || '/logo.png'}
                                alt={settings.magazineName}
                                className="w-16 h-16 rounded-2xl bg-white p-2 object-contain border border-slate-200"
                            />
                            <div>
                                <h2 className="text-xl font-bold">{settings.magazineName}</h2>
                                <p className="text-xs text-slate-500">{settings.organizationName}</p>
                            </div>
                        </div>

                        <p className="text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-[2] whitespace-pre-line">
                            {settings.aboutContent}
                        </p>

                        <div className="pt-4 flex flex-wrap gap-3">
                            <Link
                                href="/magazine/current-issue"
                                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-full text-sm font-semibold"
                            >
                                <BookOpen className="w-4 h-4" />
                                <span>നിലവിലെ പതിപ്പ് വായിക്കുക</span>
                            </Link>
                            <Link
                                href="/portal/login"
                                className="inline-flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-full text-sm font-semibold"
                            >
                                <span>രചന സമർപ്പിക്കുക</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
