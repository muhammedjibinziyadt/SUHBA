import Link from 'next/link';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, Users } from 'lucide-react';
import MagazineSubNav from '@/components/magazine/MagazineSubNav';
import { MagazineArticleCard } from '@/components/magazine/MagazineCards';
import { getAuthorBySlug } from '@/lib/public-magazine-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ authorSlug: string }>;
}): Promise<Metadata> {
    const { authorSlug } = await params;
    const { author } = await getAuthorBySlug(authorSlug);
    if (!author) return { title: 'Author Not Found | SUHBA' };
    return { title: `${author.name} | SUHBA Magazine` };
}

export default async function SingleAuthorPage({
    params,
}: {
    params: Promise<{ authorSlug: string }>;
}) {
    const { authorSlug } = await params;
    const { author, articles } = await getAuthorBySlug(authorSlug);
    if (!author) notFound();

    return (
        <div className="min-h-screen bg-background text-foreground">
            <MagazineSubNav />
            <section className="py-12 sm:py-16">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
                    <Link
                        href="/magazine/authors"
                        className="inline-flex items-center gap-2 text-sm text-emerald-600 font-medium hover:underline mb-8"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>എല്ലാ എഴുത്തുകാരിലേക്കും</span>
                    </Link>

                    <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 mb-12 flex flex-col sm:flex-row items-start sm:items-center gap-6">
                        {author.photo ? (
                            <img
                                src={author.photo}
                                alt={author.name}
                                className="w-24 h-24 rounded-3xl object-cover shrink-0"
                            />
                        ) : (
                            <div className="w-24 h-24 rounded-3xl bg-emerald-600/10 text-emerald-600 flex items-center justify-center shrink-0">
                                <Users className="w-10 h-10" />
                            </div>
                        )}
                        <div>
                            <h1 className="text-3xl font-bold mb-1">{author.name}</h1>
                            {author.designation && (
                                <p className="text-sm text-slate-500 mb-1">{author.designation}</p>
                            )}
                            {author.darsName && (
                                <p className="text-sm text-emerald-600 font-medium mb-3">
                                    {author.darsSlug ? (
                                        <Link href={`/magazine/dars/${author.darsSlug}`} className="hover:underline">
                                            {author.darsName}
                                        </Link>
                                    ) : (
                                        author.darsName
                                    )}
                                </p>
                            )}
                            {author.bio && (
                                <p className="text-sm text-slate-600 dark:text-slate-400 leading-[1.85]">
                                    {author.bio}
                                </p>
                            )}
                        </div>
                    </div>

                    <h2 className="text-2xl font-bold mb-6">പ്രസിദ്ധീകരിച്ച രചനകൾ ({articles.length})</h2>
                    {articles.length === 0 ? (
                        <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-10 text-center text-sm text-slate-500">
                            പ്രസിദ്ധീകരിച്ച രചനകളൊന്നും ഇതുവരെയില്ല.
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
