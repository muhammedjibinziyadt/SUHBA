'use client';

import { useEffect, useState } from 'react';
import { BookOpen, Calendar, FileText, Loader2 } from 'lucide-react';

interface ScheduledItem {
    _id: string;
    title: string;
    status: string;
    scheduledAt?: string;
    publishedAt?: string;
    kind: 'Issue' | 'Article';
}

export default function PublishingCalendarPanel() {
    const [items, setItems] = useState<ScheduledItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([fetch('/api/issues?all=true'), fetch('/api/articles?scope=editorial')])
            .then(async ([iRes, aRes]) => {
                const iJson = await iRes.json();
                const aJson = await aRes.json();
                const combined: ScheduledItem[] = [];
                if (iJson.success && Array.isArray(iJson.data)) {
                    iJson.data.forEach((iss: Record<string, unknown>) =>
                        combined.push({
                            _id: String(iss._id),
                            title: `Issue #${iss.issueNumber}: ${iss.title}`,
                            status: String(iss.status),
                            scheduledAt: iss.scheduledAt ? String(iss.scheduledAt) : undefined,
                            publishedAt: iss.publishedAt ? String(iss.publishedAt) : undefined,
                            kind: 'Issue',
                        })
                    );
                }
                if (aJson.success && Array.isArray(aJson.data)) {
                    aJson.data
                        .filter((a: Record<string, unknown>) =>
                            ['scheduled', 'approved', 'published'].includes(String(a.status))
                        )
                        .forEach((art: Record<string, unknown>) =>
                            combined.push({
                                _id: String(art._id),
                                title: String(art.title),
                                status: String(art.status),
                                scheduledAt: art.scheduledAt ? String(art.scheduledAt) : undefined,
                                publishedAt: art.publishedAt ? String(art.publishedAt) : undefined,
                                kind: 'Article',
                            })
                        );
                }
                combined.sort((a, b) => {
                    const da = new Date(a.scheduledAt || a.publishedAt || 0).getTime();
                    const db = new Date(b.scheduledAt || b.publishedAt || 0).getTime();
                    return db - da;
                });
                setItems(combined);
            })
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="py-12 text-center text-slate-500 flex justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Loading publishing calendar...</span>
            </div>
        );
    }

    return (
        <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
            <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-500" />
                <span>Publishing Calendar ({items.length})</span>
            </h2>
            {items.length === 0 ? (
                <p className="text-center py-10 text-slate-500 text-sm">
                    No scheduled or published issues/articles yet.
                </p>
            ) : (
                <div className="space-y-3">
                    {items.map((item) => (
                        <div
                            key={`${item.kind}-${item._id}`}
                            className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"
                        >
                            <div className="flex items-center gap-3">
                                {item.kind === 'Issue' ? (
                                    <BookOpen className="w-4 h-4 text-emerald-500" />
                                ) : (
                                    <FileText className="w-4 h-4 text-cyan-400" />
                                )}
                                <div>
                                    <p className="text-sm font-semibold text-white">{item.title}</p>
                                    <p className="text-xs text-slate-500">
                                        {item.kind} • {item.status.replace(/_/g, ' ')}
                                    </p>
                                </div>
                            </div>
                            <span className="text-xs text-slate-400">
                                {item.scheduledAt
                                    ? `Scheduled: ${new Date(item.scheduledAt).toLocaleDateString('en-IN')}`
                                    : item.publishedAt
                                    ? `Published: ${new Date(item.publishedAt).toLocaleDateString('en-IN')}`
                                    : 'Unscheduled'}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
