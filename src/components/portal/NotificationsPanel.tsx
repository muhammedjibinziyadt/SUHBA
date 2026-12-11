'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, ExternalLink, Loader2 } from 'lucide-react';

interface NotificationItem {
    _id: string;
    title: string;
    message: string;
    link?: string;
    isRead: boolean;
    createdAt: string;
}

export default function NotificationsPanel() {
    const [items, setItems] = useState<NotificationItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [markingAll, setMarkingAll] = useState(false);

    const loadNotifications = async () => {
        try {
            const res = await fetch('/api/notifications');
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) {
                setItems(json.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadNotifications();
    }, []);

    const markRead = async (id?: string) => {
        if (!id) setMarkingAll(true);
        try {
            await fetch('/api/notifications', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(id ? { id } : {}),
            });
            await loadNotifications();
        } catch (err) {
            console.error(err);
        } finally {
            setMarkingAll(false);
        }
    };

    if (loading) {
        return (
            <div className="text-center py-12 text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Loading notifications...</span>
            </div>
        );
    }

    return (
        <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Bell className="w-5 h-5 text-emerald-500" />
                    <span>Notifications ({items.filter((i) => !i.isRead).length} unread)</span>
                </h2>
                {items.some((i) => !i.isRead) && (
                    <button
                        type="button"
                        onClick={() => markRead()}
                        disabled={markingAll}
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-medium text-emerald-400 hover:border-emerald-500/40"
                    >
                        <CheckCheck className="w-4 h-4" />
                        <span>{markingAll ? 'Updating...' : 'Mark All Read'}</span>
                    </button>
                )}
            </div>

            {items.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-sm">
                    No notifications yet.
                </div>
            ) : (
                <div className="space-y-3">
                    {items.map((item) => (
                        <div
                            key={item._id}
                            className={`p-4 rounded-xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                item.isRead
                                    ? 'bg-slate-950/60 border-slate-800/80 text-slate-400'
                                    : 'bg-emerald-950/20 border-emerald-500/30 text-slate-200'
                            }`}
                        >
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    {!item.isRead && (
                                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                                    )}
                                    <h3 className="font-semibold text-sm text-white">{item.title}</h3>
                                    <span className="text-[11px] text-slate-500">
                                        {new Date(item.createdAt).toLocaleString()}
                                    </span>
                                </div>
                                <p className="text-xs sm:text-sm text-slate-400">{item.message}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                {item.link && (
                                    <Link
                                        href={item.link}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-emerald-400 hover:border-emerald-500/40"
                                    >
                                        <span>Open</span>
                                        <ExternalLink className="w-3.5 h-3.5" />
                                    </Link>
                                )}
                                {!item.isRead && (
                                    <button
                                        type="button"
                                        onClick={() => markRead(item._id)}
                                        className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:text-white"
                                    >
                                        Mark Read
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
