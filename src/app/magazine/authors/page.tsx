import Link from 'next/link';
import { Metadata } from 'next';
import { ArrowRight, Users } from 'lucide-react';
import MagazineSubNav from '@/components/magazine/MagazineSubNav';
import { getPublicAuthors } from '@/lib/public-magazine-data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Authors | SUHBA Magazine',
};

export default async function MagazineAuthorsPage() {
    const authors = await getPublicAuthors();

    return (
        <div className="min-h-screen bg-background text-foreground">
            <MagazineSubNav />
            <section className="py-12 sm:py-16">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
                    <div className="text-center max-w-2xl mx-auto mb-12">
                        <h1 className="text-3xl sm:text-5xl font-bold mb-4 leading-[1.3]">
                            എഴുത്തുകാർ
                        </h1>
                        <p className="text-slate-600 dark:text-slate-400">
                            സുഹ്ബ ഡിജിറ്റൽ മാഗസിനിൽ രചനകൾ സമർപ്പിക്കുന്ന പണ്ഡിതരും വിദ്യാർത്ഥി എഴുത്തുകാരും.
                        </p>
                    </div>

                    {authors.length === 0 ? (
                        <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center text-sm text-slate-500">
                            എഴുത്തുകാരുടെ പ്രൊഫൈലുകൾ ഉടൻ ചേർക്കുന്നതാണ്.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {authors.map((au) => (
                                <Link
                                    key={au._id}
                                    href={`/magazine/authors/${au.slug}`}
                                    className="group bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 hover:border-emerald-500/40 transition-all flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="flex items-center gap-4 mb-4">
                                            {au.photo ? (
                                                <img
                                                    src={au.photo}
                                                    alt={au.name}
                                                    className="w-14 h-14 rounded-2xl object-cover shrink-0"
                                                />
                                            ) : (
                                                <div className="w-14 h-14 rounded-2xl bg-emerald-600/10 text-emerald-600 flex items-center justify-center shrink-0">
                                                    <Users className="w-6 h-6" />
                                                </div>
                                            )}
                                            <div>
                                                <h2 className="text-lg font-bold group-hover:text-emerald-600">
                                                    {au.name}
                                                </h2>
                                                {au.designation && (
                                                    <p className="text-xs text-slate-500">{au.designation}</p>
                                                )}
                                                {au.darsName && (
                                                    <p className="text-xs text-emerald-600 font-medium">
                                                        {au.darsName}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        {au.bio && (
                                            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-[1.8]">
                                                {au.bio}
                                            </p>
                                        )}
                                    </div>
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                                        <span>രചനകൾ കാണുക</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </span>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
