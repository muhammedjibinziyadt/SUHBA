'use client';

import { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import type {
    PublicArticleItem,
    PublicCategoryItem,
    PublicDarsItem,
    PublicIssueItem,
} from '@/lib/public-magazine-data';
import { MagazineArticleCard } from './MagazineCards';

interface MagazineSearchClientProps {
    initialArticles: PublicArticleItem[];
    categories: PublicCategoryItem[];
    darsList: PublicDarsItem[];
    issues: PublicIssueItem[];
    heading?: string;
    subheading?: string;
}

export default function MagazineSearchClient({
    initialArticles,
    categories,
    darsList,
    issues,
    heading = 'തിരയുക',
    subheading = 'ലേഖനങ്ങൾ, കവിതകൾ, എഴുത്തുകാർ, ദർസുകൾ, പതിപ്പുകൾ എന്നിവയിൽ തിരയുക.',
}: MagazineSearchClientProps) {
    const [q, setQ] = useState('');
    const [language, setLanguage] = useState('all');
    const [categoryId, setCategoryId] = useState('');
    const [darsId, setDarsId] = useState('');
    const [issueId, setIssueId] = useState('');
    const [articles, setArticles] = useState<PublicArticleItem[]>(initialArticles);
    const [searching, setSearching] = useState(false);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        setSearching(true);
        try {
            const params = new URLSearchParams({ scope: 'public' });
            if (q.trim()) params.set('q', q.trim());
            if (language !== 'all') params.set('language', language);
            if (categoryId) params.set('categoryId', categoryId);
            if (darsId) params.set('darsId', darsId);
            if (issueId) params.set('issueId', issueId);

            const res = await fetch(`/api/articles?${params.toString()}`);
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) {
                setArticles(
                    json.data.map((doc: Record<string, unknown>) => {
                        const darsObj =
                            doc.darsId && typeof doc.darsId === 'object'
                                ? (doc.darsId as Record<string, unknown>)
                                : null;
                        const issueObj =
                            doc.issueId && typeof doc.issueId === 'object'
                                ? (doc.issueId as Record<string, unknown>)
                                : null;
                        const catObj =
                            doc.categoryId && typeof doc.categoryId === 'object'
                                ? (doc.categoryId as Record<string, unknown>)
                                : null;
                        return {
                            _id: String(doc._id),
                            title: String(doc.title || ''),
                            subtitle: String(doc.subtitle || ''),
                            slug: String(doc.slug || ''),
                            excerpt: String(doc.excerpt || ''),
                            content: String(doc.content || ''),
                            contentHtml: String(doc.contentHtml || ''),
                            coverImage: String(doc.coverImage || ''),
                            documentUrl: String(doc.documentUrl || ''),
                            documentType: String(doc.documentType || ''),
                            category: catObj
                                ? String(catObj.nameMl || catObj.name || doc.category || '')
                                : String(doc.category || ''),
                            categorySlug: catObj ? String(catObj.slug || '') : '',
                            categoryId: catObj ? String(catObj._id || '') : String(doc.categoryId || ''),
                            language: String(doc.language || 'ml'),
                            authorName: String(doc.authorName || ''),
                            authorProfileId: String(doc.authorProfileId || ''),
                            authorSlug: '',
                            darsName: darsObj ? String(darsObj.name || '') : '',
                            darsPlace: darsObj ? String(darsObj.place || '') : '',
                            darsSlug: darsObj ? String(darsObj.slug || '') : '',
                            darsId: darsObj ? String(darsObj._id || '') : String(doc.darsId || ''),
                            issueId: issueObj ? String(issueObj._id || '') : String(doc.issueId || ''),
                            issueTitle: issueObj ? String(issueObj.title || '') : '',
                            issueSlug: issueObj ? String(issueObj.slug || '') : '',
                            issueNumber:
                                issueObj && typeof issueObj.issueNumber === 'number'
                                    ? issueObj.issueNumber
                                    : null,
                            issueVolume:
                                issueObj && typeof issueObj.volume === 'number' ? issueObj.volume : null,
                            references: [],
                            isFeatured: Boolean(doc.isFeatured),
                            readTimeMinutes: Number(doc.readTimeMinutes || 1),
                            viewCount: Number(doc.viewCount || 0),
                            publishedAt: doc.publishedAt ? String(doc.publishedAt) : null,
                        };
                    })
                );
            }
            if (q.trim()) {
                fetch('/api/analytics', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ eventType: 'search', query: q.trim() }),
                }).catch(() => {});
            }
        } catch {
            // Keep local list
        } finally {
            setSearching(false);
        }
    };

    const filtered = useMemo(() => {
        const needle = q.trim().toLowerCase();
        return articles.filter((art) => {
            if (language !== 'all' && art.language !== language) return false;
            if (categoryId && art.categoryId !== categoryId) return false;
            if (darsId && art.darsId !== darsId) return false;
            if (issueId && art.issueId !== issueId) return false;
            if (!needle) return true;
            return (
                art.title.toLowerCase().includes(needle) ||
                art.excerpt.toLowerCase().includes(needle) ||
                art.authorName.toLowerCase().includes(needle) ||
                art.darsName.toLowerCase().includes(needle) ||
                art.category.toLowerCase().includes(needle)
            );
        });
    }, [articles, q, language, categoryId, darsId, issueId]);

    return (
        <section className="py-12 sm:py-16 bg-background">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
                <div className="text-center max-w-2xl mx-auto mb-10">
                    <h1 className="text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white mb-4 leading-[1.3]">
                        {heading}
                    </h1>
                    <p className="text-slate-600 dark:text-slate-400 leading-[1.8]">{subheading}</p>
                </div>

                <form
                    onSubmit={handleSearch}
                    className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 mb-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
                >
                    <div className="sm:col-span-2 relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="തലക്കെട്ട്, എഴുത്തുകാരൻ, വിഷയം..."
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                        />
                    </div>
                    <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="px-3 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                    >
                        <option value="all">എല്ലാ ഭാഷകളും</option>
                        <option value="ml">മലയാളം (ML)</option>
                        <option value="ar">അറബിക് (AR)</option>
                        <option value="en">ഇംഗ്ലീഷ് (EN)</option>
                    </select>
                    <select
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        className="px-3 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                    >
                        <option value="">എല്ലാ വിഭാഗങ്ങളും</option>
                        {categories.map((c) => (
                            <option key={c._id} value={c._id}>
                                {c.nameMl || c.name}
                            </option>
                        ))}
                    </select>
                    <select
                        value={darsId}
                        onChange={(e) => setDarsId(e.target.value)}
                        className="px-3 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                    >
                        <option value="">എല്ലാ ദർസുകളും</option>
                        {darsList.map((d) => (
                            <option key={d._id} value={d._id}>
                                {d.name}
                            </option>
                        ))}
                    </select>
                    <div className="flex gap-2">
                        <select
                            value={issueId}
                            onChange={(e) => setIssueId(e.target.value)}
                            className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                        >
                            <option value="">പതിപ്പ്</option>
                            {issues.map((iss) => (
                                <option key={iss._id} value={iss._id}>
                                    #{iss.issueNumber} {iss.title}
                                </option>
                            ))}
                        </select>
                        <button
                            type="submit"
                            disabled={searching}
                            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shrink-0"
                        >
                            {searching ? '...' : 'Go'}
                        </button>
                    </div>
                </form>

                {filtered.length === 0 ? (
                    <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center">
                        <BookOpen className="w-10 h-10 text-emerald-600 mx-auto mb-3 opacity-70" />
                        <p className="text-slate-600 dark:text-slate-400 text-sm">
                            നിങ്ങളുടെ തിരയലിന് അനുയോജ്യമായ പ്രസിദ്ധീകരിച്ച രചനകളൊന്നും കണ്ടെത്തിയില്ല.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                        {filtered.map((art) => (
                            <MagazineArticleCard key={art._id} article={art} />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
