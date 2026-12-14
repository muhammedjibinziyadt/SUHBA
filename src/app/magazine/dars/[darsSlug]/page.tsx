import Link from 'next/link';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, Building2, MapPin, Phone, UserCheck } from 'lucide-react';
import MagazineSubNav from '@/components/magazine/MagazineSubNav';
import { MagazineArticleCard } from '@/components/magazine/MagazineCards';
import { getDarsBySlug } from '@/lib/public-magazine-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ darsSlug: string }>;
}): Promise<Metadata> {
    const { darsSlug } = await params;
    const { dars } = await getDarsBySlug(darsSlug);
    if (!dars) return { title: 'Dars Not Found | SUHBA' };
    return { title: `${dars.name} | SUHBA Magazine` };
}

export default async function SingleMagazineDarsPage({
    params,
}: {
    params: Promise<{ darsSlug: string }>;
}) {
    const { darsSlug } = await params;
    const { dars, articles } = await getDarsBySlug(darsSlug);
    if (!dars) notFound();

    return (
        <div className="min-h-screen bg-background text-foreground">
            <MagazineSubNav />
            <section className="py-12 sm:py-16">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
                    <Link
                        href="/magazine/dars"
                        className="inline-flex items-center gap-2 text-sm text-emerald-600 font-medium hover:underline mb-8"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>എല്ലാ ദർസുകളിലേക്കും</span>
                    </Link>

                    <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden grid md:grid-cols-12 mb-12">
                        <div className="md:col-span-4 bg-slate-950 min-h-[220px]">
                            {dars.image ? (
                                <img src={dars.image} alt={dars.name} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-950 to-slate-950">
                                    <Building2 className="w-12 h-12 text-emerald-500/60" />
                                </div>
                            )}
                        </div>
                        <div className="md:col-span-8 p-8 flex flex-col justify-center">
                            <h1 className="text-3xl font-bold mb-3">{dars.name}</h1>
                            <div className="flex flex-wrap gap-4 text-sm text-slate-600 dark:text-slate-300 mb-4">
                                {(dars.place || dars.district) && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <MapPin className="w-4 h-4 text-emerald-600" />
                                        {[dars.place, dars.district].filter(Boolean).join(', ')}
                                    </span>
                                )}
                                {dars.usthadName && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <UserCheck className="w-4 h-4 text-emerald-600" />
                                        {dars.usthadName}
                                    </span>
                                )}
                                {dars.phoneNumber && (
                                    <a href={`tel:${dars.phoneNumber}`} className="inline-flex items-center gap-1.5 hover:text-emerald-600">
                                        <Phone className="w-4 h-4 text-emerald-600" />
                                        {dars.phoneNumber}
                                    </a>
                                )}
                            </div>
                            {dars.description && (
                                <p className="text-sm text-slate-600 dark:text-slate-400 leading-[1.85]">
                                    {dars.description}
                                </p>
                            )}
                        </div>
                    </div>

                    <h2 className="text-2xl font-bold mb-6">ഈ ദർസിൽ നിന്നുള്ള രചനകൾ ({articles.length})</h2>
                    {articles.length === 0 ? (
                        <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-10 text-center text-sm text-slate-500">
                            ഈ ദർസിൽ നിന്ന് രചനകളൊന്നും ഇതുവരെ പ്രസിദ്ധീകരിച്ചിട്ടില്ല.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                            {articles.map((art) => (
                                <MagazineArticleCard key={art._id} article={art} />
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
