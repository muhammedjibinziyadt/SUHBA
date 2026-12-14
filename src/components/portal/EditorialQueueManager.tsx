'use client';

import { useEffect, useState } from 'react';
import {
    Calendar,
    CheckCircle,
    Download,
    Eye,
    FileCheck,
    History,
    Languages,
    Loader2,
    MessageSquareWarning,
    XCircle,
} from 'lucide-react';

interface IssueOption {
    _id: string;
    title: string;
    issueNumber: number;
    volume: number;
}

interface ReviewNote {
    reviewerName: string;
    role: string;
    action: string;
    note: string;
    isInternal?: boolean;
    createdAt: string;
}

interface ArticleReviewItem {
    _id: string;
    title: string;
    subtitle?: string;
    slug: string;
    excerpt?: string;
    content: string;
    contentHtml?: string;
    documentUrl?: string;
    documentType?: string;
    category: string;
    language: string;
    authorName: string;
    darsId?: { _id: string; name: string; place?: string } | null;
    issueId?: { _id: string; title: string } | null;
    status: string;
    reviewNotes?: ReviewNote[];
    readTimeMinutes: number;
    createdAt: string;
}

interface VersionRecord {
    _id: string;
    versionNumber: number;
    title: string;
    editedByName: string;
    note: string;
    createdAt: string;
}

interface TranslationRecord {
    _id: string;
    language: string;
    title: string;
    status: string;
    translatorName: string;
}

export default function EditorialQueueManager({
    mode = 'editorial',
    defaultFilter = 'all',
}: {
    mode?: 'coordinator' | 'editorial';
    defaultFilter?: string;
}) {
    const [articles, setArticles] = useState<ArticleReviewItem[]>([]);
    const [issues, setIssues] = useState<IssueOption[]>([]);
    const [versions, setVersions] = useState<VersionRecord[]>([]);
    const [translations, setTranslations] = useState<TranslationRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState(defaultFilter);
    const [selectedArticle, setSelectedArticle] = useState<ArticleReviewItem | null>(null);
    const [reviewNote, setReviewNote] = useState('');
    const [isInternalNote, setIsInternalNote] = useState(false);
    const [assignIssueId, setAssignIssueId] = useState('');
    const [scheduleDate, setScheduleDate] = useState('');
    const [showTransForm, setShowTransForm] = useState(false);
    const [transForm, setTransForm] = useState({
        language: 'en',
        title: '',
        content: '',
        status: 'verified',
    });
    const [processing, setProcessing] = useState(false);

    const loadQueue = async () => {
        try {
            const scope = mode === 'coordinator' ? 'dars' : 'editorial';
            const reqs: Promise<Response>[] = [fetch(`/api/articles?scope=${scope}`)];
            if (mode === 'editorial') reqs.push(fetch('/api/issues?all=true'));
            const responses = await Promise.all(reqs);
            const artJson = await responses[0].json();
            if (artJson.success && Array.isArray(artJson.data)) setArticles(artJson.data);
            if (responses[1]) {
                const issJson = await responses[1].json();
                if (issJson.success && Array.isArray(issJson.data)) setIssues(issJson.data);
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

    const openReview = async (article: ArticleReviewItem) => {
        setSelectedArticle(article);
        setReviewNote('');
        setIsInternalNote(false);
        setAssignIssueId(article.issueId?._id || '');
        setShowTransForm(false);
        try {
            const [verRes, trRes] = await Promise.all([
                fetch(`/api/articles/${article._id}/versions`),
                fetch(`/api/articles/${article._id}/translations?all=true`),
            ]);
            const verJson = await verRes.json();
            const trJson = await trRes.json();
            setVersions(verJson.success ? verJson.data : []);
            setTranslations(trJson.success ? trJson.data : []);
        } catch {
            setVersions([]);
            setTranslations([]);
        }
    };

    const runAction = async (targetStatus: string) => {
        if (!selectedArticle) return;
        setProcessing(true);
        try {
            const payload: Record<string, unknown> = {
                status: targetStatus,
                isInternal: isInternalNote,
            };
            if (reviewNote.trim()) payload.reviewNote = reviewNote.trim();
            if (mode === 'editorial' && assignIssueId) payload.issueId = assignIssueId;
            if (targetStatus === 'scheduled' && scheduleDate) payload.scheduledAt = scheduleDate;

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

    const saveTranslation = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedArticle) return;
        setProcessing(true);
        try {
            const res = await fetch(`/api/articles/${selectedArticle._id}/translations`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(transForm),
            });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Translation save failed');
            setShowTransForm(false);
            setTransForm({ language: 'en', title: '', content: '', status: 'verified' });
            await openReview(selectedArticle);
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Save failed');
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
                            <span>Queue ({filtered.length})</span>
                        </h2>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        >
                            <option value="all">All Statuses</option>
                            <option value="submitted">Submitted</option>
                            <option value="resubmitted">Resubmitted</option>
                            <option value="coordinator_approved">Coordinator Approved</option>
                            <option value="under_review">Under Review</option>
                            <option value="revision_required">Revision Required</option>
                            <option value="approved">Approved</option>
                            <option value="scheduled">Scheduled</option>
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
                                        <span className="text-[11px] text-slate-500 uppercase">
                                            {art.language} • {art.readTimeMinutes}m
                                        </span>
                                    </div>
                                    <p className="font-semibold text-sm text-white line-clamp-1">{art.title}</p>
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
                        <div className="border-b border-slate-800 pb-4">
                            <span className="text-xs text-emerald-400 uppercase font-semibold">
                                {selectedArticle.category} • {selectedArticle.status.replace(/_/g, ' ')} • {selectedArticle.language.toUpperCase()}
                            </span>
                            <h3 className="text-xl font-bold text-white mt-1">{selectedArticle.title}</h3>
                            {selectedArticle.subtitle && (
                                <p className="text-sm text-slate-300 mt-1">{selectedArticle.subtitle}</p>
                            )}
                            <p className="text-xs text-slate-400 mt-1">
                                By {selectedArticle.authorName}
                                {selectedArticle.darsId?.name ? ` (${selectedArticle.darsId.name})` : ''}
                            </p>
                        </div>

                        {selectedArticle.documentUrl && (
                            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-emerald-500/30 text-xs">
                                <span className="text-slate-300">
                                    Attached Document ({selectedArticle.documentType?.toUpperCase() || 'File'})
                                </span>
                                <a
                                    href={selectedArticle.documentUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold hover:underline"
                                >
                                    <Download className="w-3.5 h-3.5" />
                                    <span>Download Document</span>
                                </a>
                            </div>
                        )}

                        {selectedArticle.contentHtml ? (
                            <div
                                dir={selectedArticle.language === 'ar' ? 'rtl' : 'ltr'}
                                className="bg-slate-950 border border-slate-800 rounded-xl p-4 max-h-72 overflow-y-auto prose prose-invert prose-sm max-w-none"
                                dangerouslySetInnerHTML={{ __html: selectedArticle.contentHtml }}
                            />
                        ) : (
                            <div
                                dir={selectedArticle.language === 'ar' ? 'rtl' : 'ltr'}
                                className="bg-slate-950 border border-slate-800 rounded-xl p-4 max-h-72 overflow-y-auto text-sm text-slate-200 whitespace-pre-line leading-relaxed"
                            >
                                {selectedArticle.content}
                            </div>
                        )}

                        {/* Review Notes & Version History */}
                        {(versions.length > 0 || (selectedArticle.reviewNotes || []).length > 0) && (
                            <div className="grid sm:grid-cols-2 gap-3 text-xs">
                                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5">
                                    <p className="font-semibold text-emerald-400 flex items-center gap-1">
                                        <History className="w-3.5 h-3.5" />
                                        <span>Version History ({versions.length})</span>
                                    </p>
                                    {versions.slice(0, 4).map((v) => (
                                        <p key={v._id} className="text-slate-400">
                                            v{v.versionNumber} — {v.editedByName} ({v.note})
                                        </p>
                                    ))}
                                </div>
                                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5">
                                    <p className="font-semibold text-amber-400">Review Log</p>
                                    {(selectedArticle.reviewNotes || []).slice(-4).map((rn, idx) => (
                                        <p key={idx} className="text-slate-400">
                                            <span className="text-slate-200">
                                                {rn.reviewerName}
                                                {rn.isInternal ? ' [Internal]' : ''}:
                                            </span>{' '}
                                            {rn.note || rn.action}
                                        </p>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Verified Translations */}
                        {mode === 'editorial' && (
                            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                                        <Languages className="w-4 h-4 text-emerald-500" />
                                        <span>Verified Translations ({translations.length})</span>
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setShowTransForm((prev) => !prev)}
                                        className="text-xs text-emerald-400 hover:underline"
                                    >
                                        {showTransForm ? 'Close' : '+ Add / Verify Translation'}
                                    </button>
                                </div>
                                {translations.map((tr) => (
                                    <div key={tr._id} className="text-xs text-slate-300 flex justify-between">
                                        <span>
                                            [{tr.language.toUpperCase()}] {tr.title}
                                        </span>
                                        <span className="text-emerald-400 uppercase">{tr.status}</span>
                                    </div>
                                ))}
                                {showTransForm && (
                                    <form onSubmit={saveTranslation} className="space-y-2.5 pt-2 border-t border-slate-800">
                                        <div className="grid grid-cols-2 gap-2">
                                            <select
                                                value={transForm.language}
                                                onChange={(e) => setTransForm({ ...transForm, language: e.target.value })}
                                                className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                                            >
                                                <option value="ml">Malayalam</option>
                                                <option value="ar">Arabic</option>
                                                <option value="en">English</option>
                                            </select>
                                            <select
                                                value={transForm.status}
                                                onChange={(e) => setTransForm({ ...transForm, status: e.target.value })}
                                                className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                                            >
                                                <option value="draft">Draft</option>
                                                <option value="verified">Verified</option>
                                                <option value="published">Published</option>
                                            </select>
                                        </div>
                                        <input
                                            type="text"
                                            required
                                            placeholder="Translated title"
                                            value={transForm.title}
                                            onChange={(e) => setTransForm({ ...transForm, title: e.target.value })}
                                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                        />
                                        <textarea
                                            rows={3}
                                            required
                                            placeholder="Verified translation content..."
                                            value={transForm.content}
                                            onChange={(e) => setTransForm({ ...transForm, content: e.target.value })}
                                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                        />
                                        <button
                                            type="submit"
                                            className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                                        >
                                            Save Translation
                                        </button>
                                    </form>
                                )}
                            </div>
                        )}

                        {mode === 'editorial' && (
                            <div className="grid sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 mb-1">
                                        Assign to Issue
                                    </label>
                                    <select
                                        value={assignIssueId}
                                        onChange={(e) => setAssignIssueId(e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                                    >
                                        <option value="">No Issue Assigned</option>
                                        {issues.map((iss) => (
                                            <option key={iss._id} value={iss._id}>
                                                Vol {iss.volume} #{iss.issueNumber}: {iss.title}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 mb-1">
                                        Schedule Date (Optional)
                                    </label>
                                    <input
                                        type="date"
                                        value={scheduleDate}
                                        onChange={(e) => setScheduleDate(e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                                    />
                                </div>
                            </div>
                        )}

                        <div className="space-y-2">
                            <textarea
                                rows={2}
                                value={reviewNote}
                                onChange={(e) => setReviewNote(e.target.value)}
                                placeholder="Reviewer feedback or comment..."
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                            />
                            {mode === 'editorial' && (
                                <label className="inline-flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={isInternalNote}
                                        onChange={(e) => setIsInternalNote(e.target.checked)}
                                    />
                                    <span>Internal editorial comment (hidden from student author)</span>
                                </label>
                            )}
                        </div>

                        <div className="flex flex-wrap gap-2 pt-2">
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
                                        onClick={() => runAction('revision_required')}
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
                                        onClick={() => runAction('under_review')}
                                        className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                    >
                                        <Eye className="w-3.5 h-3.5" />
                                        <span>Under Review</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() => runAction('approved')}
                                        className="px-3 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                    >
                                        <CheckCircle className="w-3.5 h-3.5" />
                                        <span>Approve</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() => runAction('scheduled')}
                                        className="px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                    >
                                        <Calendar className="w-3.5 h-3.5" />
                                        <span>Schedule</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() => runAction('published')}
                                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                    >
                                        <CheckCircle className="w-3.5 h-3.5" />
                                        <span>Publish (Chief Editor)</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() => runAction('revision_required')}
                                        className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                    >
                                        <MessageSquareWarning className="w-3.5 h-3.5" />
                                        <span>Revision</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() => runAction('rejected')}
                                        className="px-3 py-2 rounded-xl bg-red-600/80 hover:bg-red-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                    >
                                        <XCircle className="w-3.5 h-3.5" />
                                        <span>Reject</span>
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="bg-slate-900 rounded-2xl p-12 border border-slate-800 text-center text-slate-500 text-sm">
                        Select a submission from the queue to review, inspect versions, verify translations, or update workflow status.
                    </div>
                )}
            </div>
        </div>
    );
}
