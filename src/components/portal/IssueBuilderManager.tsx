'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    ArrowDown,
    ArrowUp,
    BookOpen,
    Edit3,
    Loader2,
    Plus,
    Trash2,
    Upload,
} from 'lucide-react';
import { uploadMediaFile } from '@/lib/upload-client';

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
    title: string;
    slug: string;
    description?: string;
    coverImage?: string;
    pdfUrl?: string;
    status: 'draft' | 'published' | 'archived';
    articleIds: Array<IssueArticleRef | string>;
    publishedAt?: string;
}

export default function IssueBuilderManager() {
    const [issues, setIssues] = useState<IssueRecord[]>([]);
    const [allArticles, setAllArticles] = useState<IssueArticleRef[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    const [form, setForm] = useState({
        volume: 1,
        issueNumber: 1,
        title: '',
        description: '',
        coverImage: '',
        pdfUrl: '',
        status: 'draft' as 'draft' | 'published' | 'archived',
        articleIds: [] as string[],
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
                    artJson.data.filter(
                        (a: IssueArticleRef) =>
                            a.status === 'approved' ||
                            a.status === 'published' ||
                            a.status === 'coordinator_approved'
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
            title: '',
            description: '',
            coverImage: '',
            pdfUrl: '',
            status: 'draft',
            articleIds: [],
        });
    };

    const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const url = await uploadMediaFile(file);
            setForm((prev) => ({ ...prev, coverImage: url }));
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Cover upload failed');
        } finally {
            setUploading(false);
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
        try {
            const url = editingId ? `/api/issues/${editingId}` : '/api/issues';
            const method = editingId ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const json = await res.json();
            if (!res.ok || !json.success) {
                throw new Error(json.error || 'Failed to save issue');
            }
            resetForm();
            await loadData();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to save issue');
        } finally {
            setSaving(false);
        }
    };

    const startEdit = (issue: IssueRecord) => {
        setEditingId(issue._id);
        setForm({
            volume: issue.volume || 1,
            issueNumber: issue.issueNumber || 1,
            title: issue.title || '',
            description: issue.description || '',
            coverImage: issue.coverImage || '',
            pdfUrl: issue.pdfUrl || '',
            status: issue.status || 'draft',
            articleIds: (issue.articleIds || []).map((item) =>
                typeof item === 'object' ? item._id : String(item)
            ),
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
        <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6">
                <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                            <Plus className="w-5 h-5 text-emerald-500" />
                            <span>{editingId ? 'Edit Magazine Issue' : 'Create Magazine Issue'}</span>
                        </h2>
                        {editingId && (
                            <button
                                type="button"
                                onClick={resetForm}
                                className="text-xs text-slate-400 hover:text-white"
                            >
                                Cancel Edit
                            </button>
                        )}
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-3 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Volume</label>
                                <input
                                    type="number"
                                    min={1}
                                    value={form.volume}
                                    onChange={(e) =>
                                        setForm({ ...form, volume: parseInt(e.target.value, 10) || 1 })
                                    }
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Issue No.</label>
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
                                <label className="block text-xs font-medium text-slate-500 mb-1">Status</label>
                                <select
                                    value={form.status}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            status: e.target.value as 'draft' | 'published' | 'archived',
                                        })
                                    }
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-sm"
                                >
                                    <option value="draft">Draft</option>
                                    <option value="published">Published</option>
                                    <option value="archived">Archived</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Issue Title</label>
                            <input
                                type="text"
                                required
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                placeholder="e.g. റബീഉൽ അവ്വൽ പതിപ്പ് 2026"
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Description</label>
                            <textarea
                                rows={2}
                                value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white text-sm"
                            />
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Cover Image</label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="url"
                                        value={form.coverImage}
                                        onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                                        placeholder="https://..."
                                        className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                                    />
                                    <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white shrink-0">
                                        {uploading ? (
                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        ) : (
                                            <Upload className="w-3.5 h-3.5" />
                                        )}
                                        <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                                    </label>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">
                                    Full PDF URL (Optional)
                                </label>
                                <input
                                    type="url"
                                    value={form.pdfUrl}
                                    onChange={(e) => setForm({ ...form, pdfUrl: e.target.value })}
                                    placeholder="https://..."
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                                />
                            </div>
                        </div>

                        {/* Ordered Article Picker */}
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-2">
                                Issue Table of Contents ({form.articleIds.length} selected)
                            </label>
                            {form.articleIds.length > 0 && (
                                <div className="mb-3 space-y-1.5 bg-slate-950 border border-emerald-500/20 rounded-xl p-3">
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
                                                <div className="flex items-center gap-1 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => moveSelected(idx, -1)}
                                                        className="p-1 text-slate-400 hover:text-white"
                                                    >
                                                        <ArrowUp className="w-3 h-3" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => moveSelected(idx, 1)}
                                                        className="p-1 text-slate-400 hover:text-white"
                                                    >
                                                        <ArrowDown className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            <div className="max-h-48 overflow-y-auto space-y-1.5 bg-slate-950 border border-slate-800 rounded-xl p-3">
                                {allArticles.length === 0 ? (
                                    <p className="text-xs text-slate-500 text-center py-3">
                                        No approved articles available yet.
                                    </p>
                                ) : (
                                    allArticles.map((art) => (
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
                                            <span className="text-[10px] text-slate-500 shrink-0">
                                                {art.status}
                                            </span>
                                        </label>
                                    ))
                                )}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors disabled:opacity-50"
                        >
                            {saving
                                ? 'Saving Issue...'
                                : editingId
                                ? 'Update Magazine Issue'
                                : 'Save Magazine Issue'}
                        </button>
                    </form>
                </div>
            </div>

            <div className="lg:col-span-6">
                <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                    <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-emerald-500" />
                        <span>Magazine Issues ({issues.length})</span>
                    </h2>
                    {issues.length === 0 ? (
                        <p className="text-center py-10 text-slate-500 text-sm">
                            No magazine issues created yet.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {issues.map((issue) => (
                                <div
                                    key={issue._id}
                                    className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-start justify-between gap-4"
                                >
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <span className="text-xs font-semibold text-emerald-400">
                                                Vol {issue.volume} • Issue {issue.issueNumber}
                                            </span>
                                            <span
                                                className={`px-2 py-0.5 rounded-full text-[10px] uppercase border ${
                                                    issue.status === 'published'
                                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                                        : 'bg-slate-800 text-slate-400 border-slate-700'
                                                }`}
                                            >
                                                {issue.status}
                                            </span>
                                        </div>
                                        <h3 className="font-semibold text-white text-sm">{issue.title}</h3>
                                        <p className="text-xs text-slate-400 mt-1">
                                            {issue.articleIds?.length || 0} linked articles
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        {issue.status === 'published' && (
                                            <Link
                                                href={`/magazine/${issue.slug}`}
                                                className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-400 text-xs"
                                            >
                                                View
                                            </Link>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => startEdit(issue)}
                                            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-emerald-400"
                                        >
                                            <Edit3 className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(issue._id)}
                                            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
