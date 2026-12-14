import Link from 'next/link';
import { Metadata } from 'next';
import { ArrowRight, FolderOpen } from 'lucide-react';
import MagazineSubNav from '@/components/magazine/MagazineSubNav';
import { getPublicCategories } from '@/lib/public-magazine-data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Categories | SUHBA Magazine',
};

export default async function MagazineCategoriesPage() {
    const categories = await getPublicCategories();

    return (
        <div className="min-h-screen bg-background text-foreground">
            <MagazineSubNav />
            <section className="py-12 sm:py-16">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
                    <div className="text-center max-w-2xl mx-auto mb-12">
                        <h1 className="text-3xl sm:text-5xl font-bold mb-4 leading-[1.3]">
                            വിഭാഗങ്ങൾ
                        </h1>
                        <p className="text-slate-600 dark:text-slate-400">
                            വിഷയാധിഷ്ഠിതമായി മാഗസിൻ രചനകൾ തിരഞ്ഞെടുത്ത് വായിക്കുക.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {categories.map((cat) => (
                            <Link
                                key={cat._id}
                                href={`/magazine/categories/${cat.slug}`}
                                className="group bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 hover:border-emerald-500/40 transition-all flex flex-col justify-between"
                            >
                                <div>
                                    <div className="w-10 h-10 rounded-xl bg-emerald-600/10 text-emerald-600 flex items-center justify-center mb-4">
                                        <FolderOpen className="w-5 h-5" />
                                    </div>
                                    <h2 className="text-xl font-bold mb-1 group-hover:text-emerald-600">
                                        {cat.nameMl || cat.name}
                                    </h2>
                                    {cat.nameMl && cat.name !== cat.nameMl && (
                                        <p className="text-xs text-slate-500 mb-2">{cat.name}</p>
                                    )}
                                    {cat.description && (
                                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-[1.7] mb-4">
                                            {cat.description}
                                        </p>
                                    )}
                                </div>
                                <div className="flex items-center justify-between pt-4 border-t border-slate-200/70 dark:border-slate-800 text-xs font-semibold text-emerald-600">
                                    <span>{cat.articleCount || 0} രചനകൾ</span>
                                    <ArrowRight className="w-4 h-4" />
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
