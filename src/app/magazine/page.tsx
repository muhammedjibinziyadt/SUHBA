import Link from 'next/link';
import { Metadata } from 'next';
import {
    ArrowRight,
    BookOpen,
    Building2,
    Calendar,
    FolderOpen,
    Megaphone,
    Sparkles,
    Users,
} from 'lucide-react';
import MagazineSubNav from '@/components/magazine/MagazineSubNav';
import NewsletterBox from '@/components/magazine/NewsletterBox';
import { MagazineArticleCard, MagazineIssueCard } from '@/components/magazine/MagazineCards';
import {
    getMagazineSettings,
    getPublicAnnouncements,
    getPublicAuthors,
    getPublicCategories,
    getPublicDarsList,
    getPublishedArticles,
    getPublishedIssues,
} from '@/lib/public-magazine-data';
import { SITE_URL } from '@/lib/site-config';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Digital Magazine | SUHBA',
    description:
        'SUHBA Digital Magazine — Multilingual Malayalam, Arabic & English writings from 41+ Suffa Dars institutions.',
    alternates: { canonical: `${SITE_URL}/magazine` },
};

export default async function MagazineHomePage() {
    const [settings, issues, articles, categories, authors, darsList, announcements] =
        await Promise.all([
            getMagazineSettings(),
            getPublishedIssues(),
            getPublishedArticles(24),
            getPublicCategories(),
            getPublicAuthors(),
            getPublicDarsList(),
            getPublicAnnouncements(3),
        ]);

    const featuredIssue = issues[0] || null;
    const previousIssues = issues.slice(1, 7);
    const featuredArticle = articles.find((a) => a.isFeatured) || articles[0] || null;
    const editorsChoiceArticles = articles.filter((a) => a.isEditorsChoice).slice(0, 3);
    const trendingArticles = articles.filter((a) => a.isTrending).slice(0, 3);
    const latestArticles = articles.slice(0, 6);
    const featuredAuthors = authors.slice(0, 6);
    const topDars = darsList.slice(0, 6);
    const sections = settings.homepageSections;

    return (
        <div className="min-h-screen bg-background text-foreground">
            <MagazineSubNav />

            <section className="relative py-12 sm:py-16 overflow-hidden">
                {/* Subtle literary background illustrations (desktop/tablet only, zero CLS) */}
                <img
                    src="/images/magazine/scholar-reading.svg"
                    alt=""
                    width={240}
                    height={240}
                    loading="lazy"
                    decoding="async"
                    aria-hidden="true"
                    className="hidden lg:block pointer-events-none select-none absolute top-6 left-4 xl:left-10 w-52 h-52 opacity-40 dark:opacity-25"
                />
                <img
                    src="/images/magazine/open-book.svg"
                    alt=""
                    width={260}
                    height={204}
                    loading="lazy"
                    decoding="async"
                    aria-hidden="true"
                    className="hidden lg:block pointer-events-none select-none absolute top-14 right-4 xl:right-10 w-56 h-auto opacity-45 dark:opacity-25"
                />
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl space-y-16 relative z-10">
                    {/* A. Magazine Introduction */}
                    <div className="text-center max-w-3xl mx-auto">
                        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-5">
                            <img
                                src={settings.magazineLogo || '/logo.png'}
                                alt={settings.magazineName}
                                className="w-6 h-6 rounded-full bg-white p-0.5 object-contain"
                            />
                            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                {settings.organizationName}
                            </span>
                        </div>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white mb-5 leading-[1.3]">
                            {settings.magazineName}
                        </h1>
                        <p className="text-lg text-slate-600 dark:text-slate-400 leading-[1.9] mb-6">
                            {settings.introduction}
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-3">
                            {featuredIssue && (
                                <Link
                                    href={`/magazine/issues/${featuredIssue.slug}/reader`}
                                    className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-full text-sm font-semibold transition-all shadow-lg"
                                >
                                    <BookOpen className="w-4 h-4" />
                                    <span>ഇപ്പോൾ വായിക്കുക</span>
                                </Link>
                            )}
                            <Link
                                href="/magazine/articles"
                                className="inline-flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-full text-sm font-semibold transition-all"
                            >
                                <span>എല്ലാ രചനകളും</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>

                    {/* B. Featured Issue */}
                    {sections?.showFeaturedIssue !== false && featuredIssue && (
                        <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
                            <div className="md:col-span-5 bg-slate-900 min-h-[280px] relative">
                                {featuredIssue.coverImage ? (
                                    <img
                                        src={featuredIssue.coverImage}
                                        alt={featuredIssue.title}
                                        loading="eager"
                                        decoding="async"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-900/70 to-slate-950 p-10">
                                        <BookOpen className="w-16 h-16 text-emerald-400/70" />
                                    </div>
                                )}
                            </div>
                            <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-between">
                                <div className="flex flex-col justify-center">
                                    <span className="inline-block w-fit px-3.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-xs font-semibold mb-4">
                                        പുതിയ പതിപ്പ് • വാല്യം {featuredIssue.volume} • ലക്കം {featuredIssue.issueNumber}
                                        {featuredIssue.month ? ` • ${featuredIssue.month} ${featuredIssue.year}` : ''}
                                    </span>
                                    <h2 className="magazine-article-heading font-bold text-slate-900 dark:text-white mb-4">
                                        {featuredIssue.title}
                                    </h2>
                                    {featuredIssue.publishedAt && (
                                        <p className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 mb-6">
                                            <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                            <span>{new Date(featuredIssue.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                                        </p>
                                    )}
                                </div>
                                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                                    <Link
                                        href={`/magazine/issues/${featuredIssue.slug}/reader`}
                                        className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-full text-sm font-semibold"
                                    >
                                        <BookOpen className="w-4 h-4" />
                                        <span>Read Now (Digital Reader)</span>
                                    </Link>
                                    <Link
                                        href={`/magazine/issues/${featuredIssue.slug}/contents`}
                                        className="inline-flex items-center gap-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 px-5 py-2.5 rounded-full text-sm font-semibold"
                                    >
                                        <span>View Contents</span>
                                    </Link>
                                    {featuredIssue.publishedAt && (
                                        <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-slate-500">
                                            <Calendar className="w-3.5 h-3.5" />
                                            {new Date(featuredIssue.publishedAt).toLocaleDateString('en-IN')}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* C. Featured Article */}
                    {sections?.showFeaturedArticle !== false && featuredArticle && (
                        <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/40 rounded-3xl p-8 sm:p-10 grid md:grid-cols-12 gap-8 items-center">
                            <div className="md:col-span-8 space-y-3">
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>എഡിറ്റോറിയൽ തിരഞ്ഞെടുത്ത രചന • {featuredArticle.category}</span>
                                </span>
                                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-[1.35]">
                                    {featuredArticle.title}
                                </h2>
                                {featuredArticle.subtitle && (
                                    <p className="text-base text-slate-700 dark:text-slate-300 font-medium">
                                        {featuredArticle.subtitle}
                                    </p>
                                )}
                                {featuredArticle.excerpt && (
                                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-[1.85]">
                                        {featuredArticle.excerpt}
                                    </p>
                                )}
                                <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-500">
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                                        {featuredArticle.authorName}
                                    </span>
                                    {featuredArticle.darsName && <span>• {featuredArticle.darsName}</span>}
                                    <Link
                                        href={`/magazine/articles/${featuredArticle.slug}`}
                                        className="ml-auto inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                                    >
                                        <span>ലേഖനം വായിക്കുക</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </Link>
                                </div>
                            </div>
                            {featuredArticle.coverImage && (
                                <div className="md:col-span-4 aspect-[16/9] md:aspect-auto md:h-52 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
                                    <img
                                        src={featuredArticle.coverImage}
                                        alt={featuredArticle.title}
                                        width={1200}
                                        height={675}
                                        loading="lazy"
                                        decoding="async"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            )}
                        </div>
                    )}

                    {/* D. Latest Articles */}
                    <div>
                        <div className="flex items-center justify-between gap-4 mb-8">
                            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                                പുതിയ രചനകൾ
                            </h2>
                            <Link
                                href="/magazine/articles"
                                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                            >
                                <span>എല്ലാം കാണുക</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>

                        {latestArticles.length === 0 ? (
                            <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-10 text-center text-sm text-slate-500">
                                പ്രസിദ്ധീകരിച്ച രചനകൾ ഉടൻ ചേർക്കുന്നതാണ്.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                                {latestArticles.map((art) => (
                                    <MagazineArticleCard key={art._id} article={art} />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Editor's Choice */}
                    {sections?.showEditorsChoice !== false && editorsChoiceArticles.length > 0 && (
                        <div>
                            <div className="flex items-center justify-between gap-4 mb-8">
                                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                                    എഡിറ്റേഴ്സ് ചോയ്സ്
                                </h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                                {editorsChoiceArticles.map((art) => (
                                    <MagazineArticleCard key={art._id} article={art} />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Trending Articles */}
                    {sections?.showTrending !== false && trendingArticles.length > 0 && (
                        <div>
                            <div className="flex items-center justify-between gap-4 mb-8">
                                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                                    ട്രെൻഡിംഗ് രചനകൾ
                                </h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                                {trendingArticles.map((art) => (
                                    <MagazineArticleCard key={art._id} article={art} />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* E. Categories */}
                    {sections?.showCategories !== false && categories.length > 0 && (
                        <div>
                            <div className="flex items-center justify-between gap-4 mb-6">
                                <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    <FolderOpen className="w-5 h-5 text-emerald-600" />
                                    <span>വിഭാഗങ്ങൾ</span>
                                </h2>
                                <Link
                                    href="/magazine/categories"
                                    className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                                >
                                    എല്ലാ വിഭാഗങ്ങളും
                                </Link>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                {categories.map((cat) => (
                                    <Link
                                        key={cat._id}
                                        href={`/magazine/categories/${cat.slug}`}
                                        className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 transition-all"
                                    >
                                        <p className="font-bold text-slate-900 dark:text-white mb-1">
                                            {cat.nameMl || cat.name}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {cat.articleCount || 0} രചനകൾ
                                        </p>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* F. Previous Issues */}
                    {sections?.showPreviousIssues !== false && previousIssues.length > 0 && (
                        <div>
                            <div className="flex items-center justify-between gap-4 mb-8">
                                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                                    മുൻ പതിപ്പുകൾ
                                </h2>
                                <Link
                                    href="/magazine/issues"
                                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                                >
                                    <span>മാഗസിൻ ശേഖരം</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                                {previousIssues.map((iss) => (
                                    <MagazineIssueCard key={iss._id} issue={iss} />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* G. Contributors: Authors & Participating Dars */}
                    {sections?.showContributors !== false && (featuredAuthors.length > 0 || topDars.length > 0) && (
                        <div className="grid lg:grid-cols-2 gap-8">
                            {featuredAuthors.length > 0 && (
                                <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="text-xl font-bold flex items-center gap-2">
                                            <Users className="w-5 h-5 text-emerald-600" />
                                            <span>എഴുത്തുകാർ</span>
                                        </h3>
                                        <Link
                                            href="/magazine/authors"
                                            className="text-xs font-semibold text-emerald-600 hover:underline"
                                        >
                                            എല്ലാവരും
                                        </Link>
                                    </div>
                                    <div className="space-y-3">
                                        {featuredAuthors.map((au) => (
                                            <Link
                                                key={au._id}
                                                href={`/magazine/authors/${au.slug}`}
                                                className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40"
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    {au.photo && (
                                                        <img
                                                            src={au.photo}
                                                            alt={au.name}
                                                            className="w-10 h-10 rounded-full object-cover shrink-0"
                                                        />
                                                    )}
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-sm truncate">{au.name}</p>
                                                        {au.darsName && (
                                                            <p className="text-xs text-slate-500 truncate">
                                                                {au.darsName}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                                <ArrowRight className="w-4 h-4 text-emerald-600 shrink-0" />
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {topDars.length > 0 && (
                                <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="text-xl font-bold flex items-center gap-2">
                                            <Building2 className="w-5 h-5 text-emerald-600" />
                                            <span>പങ്കാളി ദർസുകൾ</span>
                                        </h3>
                                        <Link
                                            href="/magazine/dars"
                                            className="text-xs font-semibold text-emerald-600 hover:underline"
                                        >
                                            എല്ലാ ദർസുകളും
                                        </Link>
                                    </div>
                                    <div className="space-y-3">
                                        {topDars.map((d) => (
                                            <Link
                                                key={d._id}
                                                href={`/magazine/dars/${d.slug}`}
                                                className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40"
                                            >
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-sm truncate">{d.name}</p>
                                                    <p className="text-xs text-slate-500 truncate">
                                                        {d.usthadName}
                                                        {d.place ? ` • ${d.place}` : ''}
                                                    </p>
                                                </div>
                                                <span className="text-xs font-semibold text-emerald-600 shrink-0">
                                                    {d.articleCount || 0} രചനകൾ
                                                </span>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* H. Magazine Updates & Newsletter */}
                    {sections?.showAnnouncements !== false && announcements.length > 0 && (
                        <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8">
                            <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
                                <Megaphone className="w-5 h-5 text-emerald-600" />
                                <span>അറിയിപ്പുകൾ</span>
                            </h3>
                            <div className="space-y-2.5">
                                {announcements.map((a) => (
                                    <div
                                        key={a._id}
                                        className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                                    >
                                        <span>{a.text}</span>
                                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-xs font-semibold shrink-0">
                                            {a.label}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {settings.newsletterEnabled && <NewsletterBox />}
                </div>
            </section>
        </div>
    );
}
