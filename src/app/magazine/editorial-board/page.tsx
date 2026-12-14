import { Metadata } from 'next';
import { Users } from 'lucide-react';
import MagazineSubNav from '@/components/magazine/MagazineSubNav';
import { getMagazineSettings } from '@/lib/public-magazine-data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Editorial Board | SUHBA Magazine',
};

export default async function EditorialBoardPage() {
    const settings = await getMagazineSettings();
    const members = settings.editorialBoardMembers || [];

    return (
        <div className="min-h-screen bg-background text-foreground">
            <MagazineSubNav />
            <section className="py-12 sm:py-16">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
                    <div className="text-center max-w-2xl mx-auto mb-12">
                        <h1 className="text-3xl sm:text-5xl font-bold mb-4 leading-[1.3]">
                            എഡിറ്റോറിയൽ <span className="text-emerald-600">ബോർഡ്</span>
                        </h1>
                        <p className="text-slate-600 dark:text-slate-400">
                            {settings.magazineName} പത്രാധിപ സമിതി അംഗങ്ങൾ.
                        </p>
                    </div>

                    {members.length === 0 ? (
                        <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center">
                            <Users className="w-10 h-10 text-emerald-600 mx-auto mb-3 opacity-70" />
                            <p className="text-sm text-slate-500">
                                എഡിറ്റോറിയൽ ബോർഡ് അംഗങ്ങളെ Admin Panel -&gt; Magazine Settings വഴി ചേർക്കാവുന്നതാണ്.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {members.map((m, idx) => (
                                <div
                                    key={`${m.name}-${idx}`}
                                    className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6"
                                >
                                    <div className="flex items-center gap-4 mb-4">
                                        {m.photo ? (
                                            <img
                                                src={m.photo}
                                                alt={m.name}
                                                className="w-14 h-14 rounded-2xl object-cover shrink-0"
                                            />
                                        ) : (
                                            <div className="w-14 h-14 rounded-2xl bg-emerald-600/10 text-emerald-600 flex items-center justify-center shrink-0">
                                                <Users className="w-6 h-6" />
                                            </div>
                                        )}
                                        <div>
                                            <h2 className="text-lg font-bold">{m.name}</h2>
                                            <p className="text-xs font-semibold text-emerald-600">{m.role}</p>
                                            {m.darsName && (
                                                <p className="text-xs text-slate-500">{m.darsName}</p>
                                            )}
                                        </div>
                                    </div>
                                    {m.bio && (
                                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-[1.8]">
                                            {m.bio}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
