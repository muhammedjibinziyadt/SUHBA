'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { BookOpen, Calendar, Clock, Eye, FileText, Search, Sparkles } from 'lucide-react';
import type { PublicArticleItem, PublicDarsItem, PublicIssueItem } from '@/lib/public-magazine-data';

const CATEGORY_OPTIONS = [
    { value: 'all', label: 'എല്ലാം' },
    { value: 'article', label: 'ലേഖനം' },
    { value: 'poem', label: 'കവിത' },
    { value: 'history', label: 'ചരിത്രം' },
    { value: 'study', label: 'പഠനം' },
    { value: 'interview', label: 'അഭിമുഖം' },
    { value: 'general', label: 'മറ്റുള്ളവ' },
];

export function getCategoryLabel(category: string): string {
    return CATEGORY_OPTIONS.find((item) => item.value === category)?.label || category;
}

interface MagazineArchiveClientProps {
    initialIssues: PublicIssueItem[];
    initialArticles: PublicArticleItem[];
    darsList: PublicDarsItem[];
    initialDarsId?: string;
}

export default function MagazineArchiveClient({
    initialIssues,
    initialArticles,
    darsList,
    initialDarsId = '',
}: MagazineArchiveClientProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [selectedDarsId, setSelectedDarsId] = useState(initialDarsId);
    const [articles, setArticles] = useState<PublicArticleItem[]>(initialArticles);
    const [searching, setSearching] = useState(false);

    const handleSearchSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSearching(true);
        try {
            const params = new URLSearchParams({ scope: 'public' });
            if (searchQuery.trim()) params.set('q', searchQuery.trim());
            if (selectedCategory !== 'all') params.set('category', selectedCategory);
            if (selectedDarsId) params.set('darsId', selectedDarsId);

            const res = await fetch(`/api/articles?${params.toString()}`);
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) {
                setArticles(
                    json.data.map((doc: Record<string, unknown>) => {
                        const darsObj = doc.darsId && typeof doc.darsId === 'object' ? (doc.darsId as Record<string, unknown>) : null;
                        const issueObj = doc.issueId && typeof doc.issueId === 'object' ? (doc.issueId as Record<string, unknown>) : null;
                        return {
                            _id: String(doc._id),
                            title: String(doc.title || ''),
                            slug: String(doc.slug || ''),
                            excerpt: String(doc.excerpt || ''),
                            content: String(doc.content || ''),
                            coverImage: String(doc.coverImage || ''),
                            category: String(doc.category || 'general'),
                            language: String(doc.language || 'ml'),
                            authorName: String(doc.authorName || ''),
                            darsName: darsObj ? String(darsObj.name || '') : '',
                            darsPlace: darsObj ? String(darsObj.place || '') : '',
                            darsId: darsObj ? String(darsObj._id || '') : String(doc.darsId || ''),
                            issueId: issueObj ? String(issueObj._id || '') : String(doc.issueId || ''),
                            issueTitle: issueObj ? String(issueObj.title || '') : '',
                            issueSlug: issueObj ? String(issueObj.slug || '') : '',
                            issueNumber: issueObj && typeof issueObj.issueNumber === 'number' ? issueObj.issueNumber : null,
                            issueVolume: issueObj && typeof issueObj.volume === 'number' ? issueObj.volume : null,
                            readTimeMinutes: Number(doc.readTimeMinutes || 1),
                            viewCount: Number(doc.viewCount || 0),
                            publishedAt: doc.publishedAt ? String(doc.publishedAt) : null,
                        };
                    })
                );
            }
            if (searchQuery.trim()) {
                fetch('/api/analytics', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ eventType: 'search', query: searchQuery.trim() }),
                }).catch(() => {});
            }
        } catch {
            // Keep existing local filter fallback
        } finally {
            setSearching(false);
        }
    };

    const filteredArticles = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return articles.filter((item) => {
            if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
            if (selectedDarsId && item.darsId !== selectedDarsId) return false;
            if (!q) return true;
            return (
                item.title.toLowerCase().includes(q) ||
                item.excerpt.toLowerCase().includes(q) ||
                item.authorName.toLowerCase().includes(q) ||
                item.darsName.toLowerCase().includes(q)
            );
        });
    }, [articles, searchQuery, selectedCategory, selectedDarsId]);

    return (
        <section className="relative py-24 sm:py-32 bg-background overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-14">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold tracking-widest text-sm mb-4 block">
                        സുഹ്ബ ഡിജിറ്റൽ മാഗസിൻ
                    </span>
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white mb-6 tracking-wide leading-[1.3]">
                        വിജ്ഞാനത്തിന്റെ <span className="text-emerald-600">അക്ഷരത്താളുകൾ</span>
                    </h1>
                    <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 leading-[1.9]">
                        സുഫ്ഫ ദർസ് വിദ്യാർത്ഥികളുടെയും പണ്ഡിതരുടെയും രചനകളും പ്രസിദ്ധീകരിച്ച മാഗസിൻ പതിപ്പുകളും ഇവിടെ വായിക്കാം.
                    </p>
                </div>

                {/* Search & Filters */}
                <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 mb-14">
                    <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6">
                        <div className="md:col-span-7 relative">
                            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="ലേഖനം, കവി, ദർസ് എന്നിവ തിരയുക..."
                                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 text-sm"
                            />
                        </div>
                        <div className="md:col-span-3">
                            <select
                                value={selectedDarsId}
                                onChange={(e) => setSelectedDarsId(e.target.value)}
                                className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 text-sm"
                            >
                                <option value="">എല്ലാ ദർസുകളും</option>
                                {darsList.map((d) => (
                                    <option key={d._id} value={d._id}>
                                        {d.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="md:col-span-2">
                            <button
                                type="submit"
                                disabled={searching}
                                className="w-full py-3 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors disabled:opacity-60"
                            >
                                {searching ? 'തിരയുന്നു...' : 'തിരയുക'}
                            </button>
                        </div>
                    </form>

                    <div className="flex flex-wrap gap-2">
                        {CATEGORY_OPTIONS.map((cat) => {
                            const active = selectedCategory === cat.value;
                            return (
                                <button
                                    key={cat.value}
                                    type="button"
                                    onClick={() => setSelectedCategory(cat.value)}
                                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                                        active
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40'
                                    }`}
                                >
                                    {cat.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Published Issues */}
                {initialIssues.length > 0 && (
                    <div className="mb-16">
                        <div className="flex items-center justify-between gap-4 mb-8">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-emerald-600 text-white">
                                    <BookOpen className="w-5 h-5" />
                                </div>
                                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-[1.4]">
                                    പ്രസിദ്ധീകരിച്ച പതിപ്പുകൾ
                                </h2>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                            {initialIssues.map((issue) => (
                                <Link
                                    key={issue._id}
                                    href={`/magazine/${issue.slug}`}
                                    className="group bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden hover:border-emerald-500/40 transition-all flex flex-col"
                                >
                                    <div className="relative h-56 bg-slate-900 overflow-hidden">
                                        {issue.coverImage ? (
                                            <img
                                                src={issue.coverImage}
                                                alt={issue.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-900/60 to-slate-950">
                                                <BookOpen className="w-12 h-12 text-emerald-400/70" />
                                            </div>
                                        )}
                                        <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-slate-950/80 text-emerald-400 text-xs font-semibold backdrop-blur-sm">
                                            വാല്യം {issue.volume} • ലക്കം {issue.issueNumber}
                                        </span>
                                    </div>
                                    <div className="p-6 flex-1 flex flex-col justify-between">
                                        <div>
                                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 leading-[1.4] group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                                                {issue.title}
                                            </h3>
                                            {issue.description && (
                                                <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3 leading-[1.8] mb-4">
                                                    {issue.description}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-200/70 dark:border-slate-800/70">
                                            <span className="inline-flex items-center gap-1.5">
                                                <FileText className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                                {issue.articleCount} രചനകൾ
                                            </span>
                                            {issue.publishedAt && (
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Calendar className="w-3.5 h-3.5" />
                                                    {new Date(issue.publishedAt).toLocaleDateString('en-IN')}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}

                {/* Published Articles */}
                <div>
                    <div className="flex items-center justify-between gap-4 mb-8">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-emerald-600 text-white">
                                <Sparkles className="w-5 h-5" />
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-[1.4]">
                                ലേഖനങ്ങളും സൃഷ്ടികളും
                            </h2>
                        </div>
                        <span className="text-sm text-slate-500 dark:text-slate-400">
                            {filteredArticles.length} രചനകൾ
                        </span>
                    </div>

                    {filteredArticles.length === 0 ? (
                        <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center">
                            <BookOpen className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto mb-4 opacity-70" />
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 leading-[1.4]">
                                രചനകളൊന്നും കണ്ടെത്തിയില്ല
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-[1.8] mb-6">
                                തിരഞ്ഞെടുത്ത വിഭാഗത്തിലോ തിരയലിലോ പ്രസിദ്ധീകരിച്ച രചനകളൊന്നും നിലവിലില്ല.
                            </p>
                            <Link
                                href="/portal/login"
                                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-full text-sm font-semibold transition-colors"
                            >
                                പോർട്ടലിൽ രചന സമർപ്പിക്കുക
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                            {filteredArticles.map((article) => (
                                <Link
                                    key={article._id}
                                    href={`/read/${article.slug}`}
                                    className="group bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden hover:border-emerald-500/40 transition-all flex flex-col justify-between"
                                >
                                    <div>
                                        {article.coverImage && (
                                            <div className="h-44 overflow-hidden bg-slate-900">
                                                <img
                                                    src={article.coverImage}
                                                    alt={article.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                />
                                            </div>
                                        )}
                                        <div className="p-6">
                                            <div className="flex flex-wrap items-center gap-2 mb-3">
                                                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                                                    {getCategoryLabel(article.category)}
                                                </span>
                                                {article.darsName && (
                                                    <span className="px-3 py-1 rounded-full text-xs bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800">
                                                        {article.darsName}
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2.5 leading-[1.45] group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                                                {article.title}
                                            </h3>
                                            {article.excerpt && (
                                                <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3 leading-[1.85]">
                                                    {article.excerpt}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="px-6 pb-6 pt-4 border-t border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                                        <span className="font-medium text-slate-700 dark:text-slate-300 truncate max-w-[55%]">
                                            {article.authorName}
                                        </span>
                                        <div className="flex items-center gap-3 shrink-0">
                                            <span className="inline-flex items-center gap-1">
                                                <Clock className="w-3.5 h-3.5" />
                                                {article.readTimeMinutes} മി.
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Eye className="w-3.5 h-3.5" />
                                                {article.viewCount}
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
