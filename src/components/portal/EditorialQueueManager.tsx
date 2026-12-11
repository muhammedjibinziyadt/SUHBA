'use client';

import { useEffect, useState } from 'react';
import { CheckCircle, Eye, FileCheck, Loader2, MessageSquareWarning, XCircle } from 'lucide-react';

interface IssueOption {
    _id: string;
    title: string;
    issueNumber: number;
    volume: number;
}

interface ArticleReviewItem {
    _id: string;
    title: string;
    slug: string;
    excerpt?: string;
    content: string;
    category: string;
    language: string;
    authorName: string;
    darsId?: { _id: string; name: string; place?: string } | null;
    issueId?: { _id: string; title: string } | null;
    status: string;
    readTimeMinutes: number;
    createdAt: string;
}

export default function EditorialQueueManager({
    mode = 'editorial',
}: {
    mode?: 'coordinator' | 'editorial';
}) {
    const [articles, setArticles] = useState<ArticleReviewItem[]>([]);
    const [issues, setIssues] = useState<IssueOption[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedArticle, setSelectedArticle] = useState<ArticleReviewItem | null>(null);
    const [reviewNote, setReviewNote] = useState('');
    const [assignIssueId, setAssignIssueId] = useState('');
    const [processing, setProcessing] = useState(false);

    const loadQueue = async () => {
        try {
            const scope = mode === 'coordinator' ? 'dars' : 'editorial';
            const reqs: Promise<Response>[] = [fetch(`/api/articles?scope=${scope}`)];
            if (mode === 'editorial') reqs.push(fetch('/api/issues?all=true'));
            const responses = await Promise.all(reqs);
            const artJson = await responses[0].json();
            if (artJson.success && Array.isArray(artJson.data)) {
                setArticles(artJson.data);
            }
            if (responses[1]) {
                const issJson = await responses[1].json();
                if (issJson.success && Array.isArray(issJson.data)) {
                    setIssues(issJson.data);
                }
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadQueue();
    }, [mode]);

    const openReview = (article: ArticleReviewItem) => {
        setSelectedArticle(article);
        setReviewNote('');
        setAssignIssueId(article.issueId?._id || '');
    };

    const runAction = async (targetStatus: string) => {
        if (!selectedArticle) return;
        setProcessing(true);
        try {
            const payload: Record<string, unknown> = { status: targetStatus };
            if (reviewNote.trim()) payload.reviewNote = reviewNote.trim();
            if (mode === 'editorial' && assignIssueId) payload.issueId = assignIssueId;

            const res = await fetch(`/api/articles/${selectedArticle._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const json = await res.json();
            if (!res.ok || !json.success) {
                throw new Error(json.error || 'Action failed');
            }
            setSelectedArticle(null);
            setReviewNote('');
            await loadQueue();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Action failed');
        } finally {
            setProcessing(false);
        }
    };

    const filtered = articles.filter((a) => statusFilter === 'all' || a.status === statusFilter);

    if (loading) {
        return (
            <div className="text-center py-12 text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Loading submission queue...</span>
            </div>
        );
    }

    return (
        <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
                <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                    <div className="flex items-center justify-between gap-3 mb-5">
                        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                            <FileCheck className="w-5 h-5 text-emerald-500" />
                            <span>Review Queue ({filtered.length})</span>
                        </h2>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        >
                            <option value="all">All Statuses</option>
                            <option value="submitted">Submitted</option>
                            <option value="coordinator_approved">Coordinator Approved</option>
                            <option value="in_review">In Review</option>
                            <option value="revision_requested">Revision Requested</option>
                            <option value="approved">Approved</option>
                            <option value="published">Published</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>

                    {filtered.length === 0 ? (
                        <p className="text-center py-10 text-slate-500 text-sm">
                            No submissions matching this filter.
                        </p>
                    ) : (
                        <div className="space-y-3 max-h-[680px] overflow-y-auto pr-1">
                            {filtered.map((art) => (
                                <button
                                    key={art._id}
                                    type="button"
                                    onClick={() => openReview(art)}
                                    className={`w-full text-left p-4 rounded-xl border transition-all ${
                                        selectedArticle?._id === art._id
                                            ? 'bg-emerald-950/30 border-emerald-500/50'
                                            : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                        <span className="text-[11px] uppercase font-medium text-emerald-400">
                                            {art.status.replace(/_/g, ' ')}
                                        </span>
                                        <span className="text-[11px] text-slate-500">
                                            {art.readTimeMinutes} min
                                        </span>
                                    </div>
                                    <p className="font-semibold text-sm text-white line-clamp-1">
                                        {art.title}
                                    </p>
                                    <p className="text-xs text-slate-400 mt-1">
                                        {art.authorName}
                                        {art.darsId?.name ? ` • ${art.darsId.name}` : ''}
                                    </p>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="lg:col-span-7">
                {selectedArticle ? (
                    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-5">
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
                            <div>
                                <span className="text-xs text-emerald-400 uppercase font-semibold">
                                    {selectedArticle.category} • {selectedArticle.status.replace(/_/g, ' ')}
                                </span>
                                <h3 className="text-xl font-bold text-white mt-1">
                                    {selectedArticle.title}
                                </h3>
                                <p className="text-xs text-slate-400 mt-1">
                                    By {selectedArticle.authorName}
                                    {selectedArticle.darsId?.name ? ` (${selectedArticle.darsId.name})` : ''}
                                </p>
                            </div>
                        </div>

                        {selectedArticle.excerpt && (
                            <p className="text-sm text-slate-300 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                                {selectedArticle.excerpt}
                            </p>
                        )}

                        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 max-h-80 overflow-y-auto text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                            {selectedArticle.content}
                        </div>

                        {mode === 'editorial' && (
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">
                                    Assign to Issue (Optional)
                                </label>
                                <select
                                    value={assignIssueId}
                                    onChange={(e) => setAssignIssueId(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                                >
                                    <option value="">No Issue Assigned</option>
                                    {issues.map((iss) => (
                                        <option key={iss._id} value={iss._id}>
                                            Vol {iss.volume} Issue {iss.issueNumber}: {iss.title}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">
                                Reviewer Note (Optional, visible to author)
                            </label>
                            <textarea
                                rows={2}
                                value={reviewNote}
                                onChange={(e) => setReviewNote(e.target.value)}
                                placeholder="Add feedback or revision notes..."
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                            />
                        </div>

                        <div className="flex flex-wrap gap-2.5 pt-2">
                            {mode === 'coordinator' ? (
                                <>
                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() => runAction('coordinator_approved')}
                                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                    >
                                        <CheckCircle className="w-4 h-4" />
                                        <span>Approve for Editorial</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() => runAction('revision_requested')}
                                        className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                    >
                                        <MessageSquareWarning className="w-4 h-4" />
                                        <span>Request Revision</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() => runAction('rejected')}
                                        className="px-4 py-2 rounded-xl bg-red-600/80 hover:bg-red-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                    >
                                        <XCircle className="w-4 h-4" />
                                        <span>Reject</span>
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() => runAction('in_review')}
                                        className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                    >
                                        <Eye className="w-4 h-4" />
                                        <span>Mark In Review</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() => runAction('approved')}
                                        className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                    >
                                        <CheckCircle className="w-4 h-4" />
                                        <span>Approve</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() => runAction('published')}
                                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                    >
                                        <CheckCircle className="w-4 h-4" />
                                        <span>Publish Live</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() => runAction('revision_requested')}
                                        className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                    >
                                        <MessageSquareWarning className="w-4 h-4" />
                                        <span>Request Revision</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() => runAction('rejected')}
                                        className="px-3.5 py-2 rounded-xl bg-red-600/80 hover:bg-red-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                    >
                                        <XCircle className="w-4 h-4" />
                                        <span>Reject</span>
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="bg-slate-900 rounded-2xl p-12 border border-slate-800 text-center text-slate-500 text-sm">
                        Select a submission from the left queue to inspect its content and take review action.
                    </div>
                )}
            </div>
        </div>
    );
}
