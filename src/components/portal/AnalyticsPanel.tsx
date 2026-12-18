'use client';

import { useEffect, useState } from 'react';
import { BarChart3, BookOpen, Eye, FileText, Loader2, Search, Users } from 'lucide-react';

interface AnalyticsData {
    totalDars: number;
    activeDars: number;
    activeCommitteeMembers: number;
    totalAuthors: number;
    totalArticles: number;
    publishedArticles: number;
    approvedArticles: number;
    draftArticles: number;
    totalIssues: number;
    publishedIssues: number;
    totalViews: number;
    topArticles: Array<{
        _id: string;
        title: string;
        slug: string;
        authorName: string;
        viewCount: number;
    }>;
    recentSearches: Array<{
        _id: string;
        query: string;
        createdAt: string;
    }>;
}

export default function AnalyticsPanel() {
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        fetch('/api/analytics')
            .then((r) => r.json())
            .then((json) => {
                if (active && json.success && json.data) setData(json.data);
            })
            .catch(console.error)
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    if (loading) {
        return (
            <div className="text-center py-12 text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Loading analytics...</span>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800 text-center text-slate-400 text-sm">
                Unable to load analytics metrics.
            </div>
        );
    }

    const stats = [
        { label: 'Total Dars', value: data.totalDars ?? data.activeDars, icon: Users },
        { label: 'Committee Members', value: data.activeCommitteeMembers ?? 0, icon: Users },
        { label: 'Authors', value: data.totalAuthors ?? 0, icon: Users },
        { label: 'Total Articles', value: data.totalArticles, icon: FileText },
        { label: 'Drafts / Pending', value: data.draftArticles ?? 0, icon: BarChart3 },
        { label: 'Approved Articles', value: data.approvedArticles ?? 0, icon: FileText },
        { label: 'Published Articles', value: data.publishedArticles, icon: FileText },
        { label: 'Total Editions', value: data.totalIssues ?? 0, icon: BookOpen },
        { label: 'Published Editions', value: data.publishedIssues ?? 0, icon: BookOpen },
        { label: 'Reader Views', value: data.totalViews, icon: Eye },
    ];

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {stats.map((stat) => (
                    <div
                        key={stat.label}
                        className="bg-slate-900 rounded-2xl p-5 border border-slate-800"
                    >
                        <stat.icon className="w-5 h-5 text-emerald-500 mb-3" />
                        <p className="text-2xl font-bold text-white">{stat.value}</p>
                        <p className="text-xs text-slate-400 mt-1">{stat.label}</p>
                    </div>
                ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                    <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                        <Eye className="w-4 h-4 text-emerald-500" />
                        <span>Most Read Articles</span>
                    </h3>
                    {data.topArticles.length === 0 ? (
                        <p className="text-sm text-slate-500 py-6 text-center">No article reads recorded yet.</p>
                    ) : (
                        <div className="space-y-3">
                            {data.topArticles.map((art) => (
                                <div
                                    key={art._id}
                                    className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between gap-3"
                                >
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-white truncate">{art.title}</p>
                                        <p className="text-xs text-slate-500">{art.authorName}</p>
                                    </div>
                                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold shrink-0">
                                        {art.viewCount} views
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                    <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                        <Search className="w-4 h-4 text-emerald-500" />
                        <span>Recent Reader Searches</span>
                    </h3>
                    {data.recentSearches.length === 0 ? (
                        <p className="text-sm text-slate-500 py-6 text-center">No search queries recorded yet.</p>
                    ) : (
                        <div className="space-y-2.5">
                            {data.recentSearches.map((item) => (
                                <div
                                    key={item._id}
                                    className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs"
                                >
                                    <span className="text-slate-200 font-medium">&ldquo;{item.query}&rdquo;</span>
                                    <span className="text-slate-500">
                                        {new Date(item.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
