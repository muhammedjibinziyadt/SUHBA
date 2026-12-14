'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    ArrowDown,
    ArrowUp,
    BookOpen,
    CheckCircle2,
    Edit3,
    Loader2,
    Plus,
    Rocket,
    Trash2,
    Upload,
} from 'lucide-react';
import { uploadMediaFile } from '@/lib/upload-client';
import type { MagazineIssuePage, MagazineIssueSection } from '@/lib/magazine-blocks';
import IssuePageBuilder from './IssuePageBuilder';

interface IssueArticleRef {
    _id: string;
    title: string;
    authorName: string;
    status: string;
}

interface IssueRecord {
    _id: string;
    issueNumber: number;
    volume: number;
    month?: string;
    year?: number;
    title: string;
    slug: string;
    description?: string;
    editorsNote?: string;
    coverImage?: string;
    pdfUrl?: string;
    layoutTemplate?: string;
    status: string;
    articleIds: Array<IssueArticleRef | string>;
    sections?: MagazineIssueSection[];
    pages?: MagazineIssuePage[];
    currentRevisionNumber?: number;
    publishedAt?: string;
}

export default function IssueBuilderManager() {
    const [issues, setIssues] = useState<IssueRecord[]>([]);
    const [allArticles, setAllArticles] = useState<IssueArticleRef[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploadingCover, setUploadingCover] = useState(false);
    const [uploadingPdf, setUploadingPdf] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

    const [form, setForm] = useState({
        volume: 1,
        issueNumber: 1,
        month: '',
        year: new Date().getFullYear(),
        title: '',
        description: '',
        editorsNote: '',
        coverImage: '',
        pdfUrl: '',
        layoutTemplate: 'classic',
        status: 'draft',
        articleIds: [] as string[],
        sections: [] as MagazineIssueSection[],
        pages: [] as MagazineIssuePage[],
    });

    const loadData = async () => {
        try {
            const [issRes, artRes] = await Promise.all([
                fetch('/api/issues?all=true'),
                fetch('/api/articles?scope=editorial'),
            ]);
            const issJson = await issRes.json();
            const artJson = await artRes.json();
            if (issJson.success && Array.isArray(issJson.data)) setIssues(issJson.data);
            if (artJson.success && Array.isArray(artJson.data)) {
                setAllArticles(
                    artJson.data.filter((a: IssueArticleRef) =>
                        ['approved', 'scheduled', 'published', 'coordinator_approved'].includes(a.status)
                    )
                );
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const resetForm = () => {
        setEditingId(null);
        setForm({
            volume: 1,
            issueNumber: issues.length + 1,
            month: '',
            year: new Date().getFullYear(),
            title: '',
            description: '',
            editorsNote: '',
            coverImage: '',
            pdfUrl: '',
            layoutTemplate: 'classic',
            status: 'draft',
            articleIds: [],
            sections: [],
            pages: [],
        });
    };

    const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingCover(true);
        try {
            const url = await uploadMediaFile(file, { category: 'cover' });
            setForm((prev) => ({ ...prev, coverImage: url }));
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Cover upload failed');
        } finally {
            setUploadingCover(false);
        }
    };

    const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingPdf(true);
        try {
            const url = await uploadMediaFile(file, { category: 'document', allowDocument: true });
            setForm((prev) => ({ ...prev, pdfUrl: url }));
        } catch (err) {
            alert(err instanceof Error ? err.message : 'PDF upload failed');
        } finally {
            setUploadingPdf(false);
        }
    };

    const toggleArticleSelection = (id: string) => {
        setForm((prev) => {
            const exists = prev.articleIds.includes(id);
            return {
                ...prev,
                articleIds: exists
                    ? prev.articleIds.filter((item) => item !== id)
                    : [...prev.articleIds, id],
            };
        });
    };

    const moveSelected = (index: number, direction: -1 | 1) => {
        setForm((prev) => {
            const next = [...prev.articleIds];
            const swapIndex = index + direction;
            if (swapIndex < 0 || swapIndex >= next.length) return prev;
            const tmp = next[index];
            next[index] = next[swapIndex];
            next[swapIndex] = tmp;
            return { ...prev, articleIds: next };
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setStatusMessage(null);
        try {
            const url = editingId ? `/api/issues/${editingId}` : '/api/issues';
            const method = editingId ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Failed to save issue');
            setStatusMessage({ type: 'ok', text: 'Issue saved successfully.' });
            resetForm();
            await loadData();
        } catch (err) {
            setStatusMessage({ type: 'err', text: err instanceof Error ? err.message : 'Save failed' });
        } finally {
            setSaving(false);
        }
    };

    const publishIssueWithChecklist = async (id: string) => {
        setStatusMessage(null);
        try {
            const res = await fetch(`/api/issues/${id}/publish`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({}),
            });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Publish validation failed');
            setStatusMessage({ type: 'ok', text: 'Issue validated, published & immutable revision saved!' });
            await loadData();
        } catch (err) {
            setStatusMessage({ type: 'err', text: err instanceof Error ? err.message : 'Publish failed' });
        }
    };

    const startEdit = (issue: IssueRecord) => {
        setEditingId(issue._id);
        setForm({
            volume: issue.volume || 1,
            issueNumber: issue.issueNumber || 1,
            month: issue.month || '',
            year: issue.year || new Date().getFullYear(),
            title: issue.title || '',
            description: issue.description || '',
            editorsNote: issue.editorsNote || '',
            coverImage: issue.coverImage || '',
            pdfUrl: issue.pdfUrl || '',
            layoutTemplate: issue.layoutTemplate || 'classic',
            status: issue.status || 'draft',
            articleIds: (issue.articleIds || []).map((item) =>
                typeof item === 'object' ? item._id : String(item)
            ),
            sections: issue.sections || [],
            pages: issue.pages || [],
        });
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this magazine issue?')) return;
        try {
            const res = await fetch(`/api/issues/${id}`, { method: 'DELETE' });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Delete failed');
            await loadData();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Delete failed');
        }
    };

    if (loading) {
        return (
            <div className="text-center py-12 text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Loading issue builder...</span>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {statusMessage && (
                <div
                    className={`px-4 py-3 rounded-xl text-xs border ${
                        statusMessage.type === 'ok'
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                            : 'bg-red-500/10 border-red-500/30 text-red-300'
                    }`}
                >
                    {statusMessage.text}
                </div>
            )}

            <div className="grid lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7">
                    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                                <Plus className="w-5 h-5 text-emerald-500" />
                                <span>{editingId ? 'Edit Issue & Builder' : 'Create Issue & Builder'}</span>
                            </h2>
                            {editingId && (
                                <button type="button" onClick={resetForm} className="text-xs text-slate-400 hover:text-white">
                                    Cancel Edit
                                </button>
                            )}
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div>
                                    <label className="block text-xs text-slate-500 mb-1">Volume</label>
                                    <input
                                        type="number"
                                        min={1}
                                        value={form.volume}
                                        onChange={(e) => setForm({ ...form, volume: parseInt(e.target.value, 10) || 1 })}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-500 mb-1">Issue No.</label>
                                    <input
                                        type="number"
                                        min={1}
                                        value={form.issueNumber}
                                        onChange={(e) =>
                                            setForm({ ...form, issueNumber: parseInt(e.target.value, 10) || 1 })
                                        }
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-500 mb-1">Month</label>
                                    <input
                                        type="text"
                                        value={form.month}
                                        onChange={(e) => setForm({ ...form, month: e.target.value })}
                                        placeholder="e.g. December"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-500 mb-1">Year</label>
                                    <input
                                        type="number"
                                        value={form.year}
                                        onChange={(e) =>
                                            setForm({ ...form, year: parseInt(e.target.value, 10) || 2026 })
                                        }
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-sm"
                                    />
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs text-slate-500 mb-1">Issue Title</label>
                                    <input
                                        type="text"
                                        required
                                        value={form.title}
                                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                                        placeholder="e.g. റബീഉൽ അവ്വൽ പതിപ്പ്"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-500 mb-1">Workflow Status</label>
                                    <select
                                        value={form.status}
                                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-sm"
                                    >
                                        <option value="draft">Draft</option>
                                        <option value="in_preparation">In Preparation</option>
                                        <option value="editorial_review">Editorial Review</option>
                                        <option value="ready_to_publish">Ready to Publish</option>
                                        <option value="scheduled">Scheduled</option>
                                        <option value="published">Published (Chief Editor/Admin)</option>
                                        <option value="archived">Archived</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs text-slate-500 mb-1">Description</label>
                                    <textarea
                                        rows={2}
                                        value={form.description}
                                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-500 mb-1">Editor&apos;s Note</label>
                                    <textarea
                                        rows={2}
                                        value={form.editorsNote}
                                        onChange={(e) => setForm({ ...form, editorsNote: e.target.value })}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                                    />
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs text-slate-500 mb-1">Cover Image</label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="url"
                                            value={form.coverImage}
                                            onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                                            placeholder="https://..."
                                            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                                        />
                                        <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-800 text-xs text-white shrink-0">
                                            {uploadingCover ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                                            <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                                        </label>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-500 mb-1">Full Issue PDF</label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="url"
                                            value={form.pdfUrl}
                                            onChange={(e) => setForm({ ...form, pdfUrl: e.target.value })}
                                            placeholder="https://..."
                                            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                                        />
                                        <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-800 text-xs text-white shrink-0">
                                            {uploadingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                                            <input type="file" accept=".pdf,application/pdf" onChange={handlePdfUpload} className="hidden" />
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {/* Linked Articles Order */}
                            <div>
                                <label className="block text-xs text-slate-500 mb-2">
                                    Approved Articles in Issue ({form.articleIds.length})
                                </label>
                                {form.articleIds.length > 0 && (
                                    <div className="mb-2 space-y-1 bg-slate-950 border border-emerald-500/20 rounded-xl p-2.5">
                                        {form.articleIds.map((id, idx) => {
                                            const found = allArticles.find((a) => a._id === id);
                                            return (
                                                <div
                                                    key={id}
                                                    className="flex items-center justify-between gap-2 text-xs text-slate-200 bg-slate-900 px-3 py-1.5 rounded-lg"
                                                >
                                                    <span className="truncate">
                                                        {idx + 1}. {found ? found.title : id}
                                                    </span>
                                                    <div className="flex gap-1 shrink-0">
                                                        <button type="button" onClick={() => moveSelected(idx, -1)}>
                                                            <ArrowUp className="w-3 h-3" />
                                                        </button>
                                                        <button type="button" onClick={() => moveSelected(idx, 1)}>
                                                            <ArrowDown className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                                <div className="max-h-36 overflow-y-auto space-y-1 bg-slate-950 border border-slate-800 rounded-xl p-2.5">
                                    {allArticles.map((art) => (
                                        <label
                                            key={art._id}
                                            className="flex items-center justify-between gap-2 text-xs text-slate-300 cursor-pointer hover:bg-slate-900 p-1.5 rounded-lg"
                                        >
                                            <span className="flex items-center gap-2 min-w-0">
                                                <input
                                                    type="checkbox"
                                                    checked={form.articleIds.includes(art._id)}
                                                    onChange={() => toggleArticleSelection(art._id)}
                                                />
                                                <span className="truncate">{art.title}</span>
                                            </span>
                                            <span className="text-[10px] text-slate-500">{art.status}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Structured 15-Block Page Builder */}
                            <IssuePageBuilder
                                sections={form.sections}
                                pages={form.pages}
                                onSectionsChange={(sections) => setForm((prev) => ({ ...prev, sections }))}
                                onPagesChange={(pages) => setForm((prev) => ({ ...prev, pages }))}
                            />

                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
                            >
                                {saving ? 'Saving Issue...' : editingId ? 'Update Issue & Layout' : 'Create Issue'}
                            </button>
                        </form>
                    </div>
                </div>

                <div className="lg:col-span-5">
                    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                        <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-emerald-500" />
                            <span>All Issues ({issues.length})</span>
                        </h2>
                        {issues.length === 0 ? (
                            <p className="text-center py-10 text-slate-500 text-sm">No issues created yet.</p>
                        ) : (
                            <div className="space-y-4">
                                {issues.map((issue) => (
                                    <div key={issue._id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                                    <span className="text-xs font-semibold text-emerald-400">
                                                        Vol {issue.volume} • #{issue.issueNumber}
                                                    </span>
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] uppercase bg-slate-800 text-slate-300">
                                                        {issue.status.replace(/_/g, ' ')}
                                                    </span>
                                                    {Boolean(issue.currentRevisionNumber) && (
                                                        <span className="text-[10px] text-slate-500">
                                                            Rev {issue.currentRevisionNumber}
                                                        </span>
                                                    )}
                                                </div>
                                                <h3 className="font-semibold text-white text-sm">{issue.title}</h3>
                                                <p className="text-xs text-slate-400 mt-1">
                                                    {issue.articleIds?.length || 0} articles • {issue.pages?.length || 0} custom pages
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-1.5 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => startEdit(issue)}
                                                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-emerald-400"
                                                    title="Edit"
                                                >
                                                    <Edit3 className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(issue._id)}
                                                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                                            {issue.status !== 'published' ? (
                                                <button
                                                    type="button"
                                                    onClick={() => publishIssueWithChecklist(issue._id)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                                                >
                                                    <Rocket className="w-3.5 h-3.5" />
                                                    <span>Validate & Publish</span>
                                                </button>
                                            ) : (
                                                <>
                                                    <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                                        Live
                                                    </span>
                                                    <Link
                                                        href={`/magazine/issues/${issue.slug}/reader`}
                                                        className="px-2.5 py-1 rounded-lg bg-emerald-600/20 text-emerald-300 text-xs"
                                                    >
                                                        Reader
                                                    </Link>
                                                    <Link
                                                        href={`/magazine/issues/${issue.slug}`}
                                                        className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs"
                                                    >
                                                        Issue Page
                                                    </Link>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
