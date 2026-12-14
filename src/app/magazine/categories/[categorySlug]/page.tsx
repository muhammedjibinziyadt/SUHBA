import Link from 'next/link';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import MagazineSubNav from '@/components/magazine/MagazineSubNav';
import { MagazineArticleCard } from '@/components/magazine/MagazineCards';
import { getCategoryBySlug } from '@/lib/public-magazine-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ categorySlug: string }>;
}): Promise<Metadata> {
    const { categorySlug } = await params;
    const { category } = await getCategoryBySlug(categorySlug);
    if (!category) return { title: 'Category Not Found | SUHBA' };
    return { title: `${category.nameMl || category.name} | SUHBA Magazine` };
}

export default async function SingleCategoryPage({
    params,
}: {
    params: Promise<{ categorySlug: string }>;
}) {
    const { categorySlug } = await params;
    const { category, articles } = await getCategoryBySlug(categorySlug);
    if (!category) notFound();

    return (
        <div className="min-h-screen bg-background text-foreground">
            <MagazineSubNav />
            <section className="py-12 sm:py-16">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
                    <Link
                        href="/magazine/categories"
                        className="inline-flex items-center gap-2 text-sm text-emerald-600 font-medium hover:underline mb-8"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>എല്ലാ വിഭാഗങ്ങളിലേക്കും</span>
                    </Link>

                    <div className="mb-10">
                        <h1 className="text-3xl sm:text-5xl font-bold mb-3 leading-[1.3]">
                            {category.nameMl || category.name}
                        </h1>
                        {category.description && (
                            <p className="text-slate-600 dark:text-slate-400">{category.description}</p>
                        )}
                    </div>

                    {articles.length === 0 ? (
                        <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center text-sm text-slate-500">
                            ഈ വിഭാഗത്തിൽ രചനകളൊന്നും ഇതുവരെ പ്രസിദ്ധീകരിച്ചിട്ടില്ല.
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
