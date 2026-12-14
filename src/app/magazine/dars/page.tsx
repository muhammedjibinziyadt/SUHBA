import Link from 'next/link';
import { Metadata } from 'next';
import { ArrowRight, Building2, MapPin, Phone, UserCheck } from 'lucide-react';
import MagazineSubNav from '@/components/magazine/MagazineSubNav';
import { getPublicDarsList } from '@/lib/public-magazine-data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Participating Dars | SUHBA Magazine',
};

export default async function MagazineDarsPage() {
    const darsList = await getPublicDarsList();

    return (
        <div className="min-h-screen bg-background text-foreground">
            <MagazineSubNav />
            <section className="py-12 sm:py-16">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
                    <div className="text-center max-w-2xl mx-auto mb-12">
                        <h1 className="text-3xl sm:text-5xl font-bold mb-4 leading-[1.3]">
                            പങ്കാളി <span className="text-emerald-600">ദർസുകൾ</span>
                        </h1>
                        <p className="text-slate-600 dark:text-slate-400">
                            സുഹ്ബ ഡിജിറ്റൽ മാഗസിനിൽ പങ്കാളികളായ {darsList.length} സുഫ്ഫ ദർസ് സ്ഥാപനങ്ങൾ.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {darsList.map((d) => (
                            <Link
                                key={d._id}
                                href={`/magazine/dars/${d.slug}`}
                                className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:shadow-xl hover:border-emerald-500/50 transition-all flex flex-col justify-between"
                            >
                                <div>
                                    <div className="relative h-40 bg-slate-950 overflow-hidden">
                                        {d.image ? (
                                            <img
                                                src={d.image}
                                                alt={d.name}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-950 to-slate-950">
                                                <Building2 className="w-10 h-10 text-emerald-500/60" />
                                            </div>
                                        )}
                                        {(d.place || d.district) && (
                                            <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-white/90 dark:bg-slate-900/90 px-2.5 py-1 rounded-full text-[11px] font-semibold">
                                                <MapPin className="w-3 h-3 text-emerald-600" />
                                                {[d.place, d.district].filter(Boolean).join(', ')}
                                            </span>
                                        )}
                                    </div>
                                    <div className="p-5">
                                        <h2 className="font-bold text-base mb-2 group-hover:text-emerald-600 line-clamp-2">
                                            {d.name}
                                        </h2>
                                        {d.usthadName && (
                                            <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5 mb-1">
                                                <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                                <span className="truncate">{d.usthadName}</span>
                                            </p>
                                        )}
                                        {d.phoneNumber && (
                                            <p className="text-xs text-slate-500 flex items-center gap-1.5">
                                                <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                                <span>{d.phoneNumber}</span>
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="px-5 pb-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-emerald-600">
                                    <span>{d.articleCount || 0} രചനകൾ</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
