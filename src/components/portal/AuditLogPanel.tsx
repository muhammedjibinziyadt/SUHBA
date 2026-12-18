'use client';

import { useEffect, useState } from 'react';
import { History, Loader2, RefreshCw } from 'lucide-react';

interface AuditLogRecord {
    _id: string;
    actorId: string;
    actorName: string;
    actorRole: string;
    action: string;
    targetType: string;
    targetId: string;
    details: string;
    createdAt: string;
}

const ACTION_FILTERS = [
    { value: 'all', label: 'All Actions' },
    { value: 'committee_login', label: 'Logins' },
    { value: 'article_created', label: 'Article Created' },
    { value: 'article_updated', label: 'Article Edited' },
    { value: 'article_deleted', label: 'Article Deleted' },
    { value: 'category_created', label: 'Category Created' },
    { value: 'edition_published', label: 'Edition Published' },
    { value: 'media_uploaded', label: 'Media Uploaded' },
    { value: 'user_permissions_updated', label: 'Permission Changes' },
    { value: 'website_settings_updated', label: 'Settings Updated' },
];

export default function AuditLogPanel() {
    const [logs, setLogs] = useState<AuditLogRecord[]>([]);
    const [actionFilter, setActionFilter] = useState('all');
    const [loading, setLoading] = useState(true);

    const fetchLogs = async (selectedAction: string) => {
        try {
            const url =
                selectedAction === 'all'
                    ? '/api/audit-logs'
                    : `/api/audit-logs?action=${encodeURIComponent(selectedAction)}`;
            const res = await fetch(url);
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) {
                setLogs(json.data);
            }
        } catch (err) {
            console.error('Failed to load activity logs:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        fetch(
            actionFilter === 'all'
                ? '/api/audit-logs'
                : `/api/audit-logs?action=${encodeURIComponent(actionFilter)}`
        )
            .then((r) => r.json())
            .then((json) => {
                if (active && json.success && Array.isArray(json.data)) {
                    setLogs(json.data);
                }
            })
            .catch(() => {})
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [actionFilter]);

    return (
        <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <History className="w-5 h-5 text-emerald-500" />
                    <span>Committee Activity Logs ({logs.length})</span>
                </h2>
                <div className="flex items-center gap-2">
                    <select
                        value={actionFilter}
                        onChange={(e) => setActionFilter(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    >
                        {ACTION_FILTERS.map((f) => (
                            <option key={f.value} value={f.value}>
                                {f.label}
                            </option>
                        ))}
                    </select>
                    <button
                        type="button"
                        onClick={() => fetchLogs(actionFilter)}
                        className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
                        title="Refresh logs"
                    >
                        <RefreshCw className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="py-12 text-center text-slate-500 flex items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Loading activity logs...</span>
                </div>
            ) : logs.length === 0 ? (
                <p className="text-center py-10 text-slate-500 text-sm">No activity logs recorded yet.</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                        <thead>
                            <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                                <th className="py-3 px-3">Timestamp</th>
                                <th className="py-3 px-3">Committee Member</th>
                                <th className="py-3 px-3">Action</th>
                                <th className="py-3 px-3">Target</th>
                                <th className="py-3 px-3">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                            {logs.map((log) => (
                                <tr key={log._id} className="hover:bg-slate-950/60">
                                    <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                                        {new Date(log.createdAt).toLocaleString()}
                                    </td>
                                    <td className="py-3 px-3">
                                        <span className="text-white font-medium">{log.actorName || 'System'}</span>{' '}
                                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300 uppercase">
                                            {log.actorRole}
                                        </span>
                                    </td>
                                    <td className="py-3 px-3">
                                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                                            {log.action.replace(/_/g, ' ')}
                                        </span>
                                    </td>
                                    <td className="py-3 px-3 text-slate-400">{log.targetType || '—'}</td>
                                    <td className="py-3 px-3 text-slate-300 max-w-md break-words">
                                        {log.details || '—'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
