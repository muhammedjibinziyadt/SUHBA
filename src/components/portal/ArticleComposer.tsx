'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Edit3, FileText, Loader2, Plus, Send, Trash2, Upload } from 'lucide-react';
import { uploadMediaFile } from '@/lib/upload-client';

interface ReviewNote {
    reviewerName: string;
    role: string;
    note: string;
    decision: string;
    createdAt: string;
}

interface ArticleItem {
    _id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    coverImage?: string;
    category: string;
    language: string;
    authorName: string;
    status: string;
    readTimeMinutes: number;
    reviewNotes?: ReviewNote[];
    createdAt: string;
}

const STATUS_BADGES: Record<string, string> = {
    draft: 'bg-slate-800 text-slate-300 border-slate-700',
    submitted: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    coordinator_approved: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    in_review: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
    revision_requested: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    approved: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    published: 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40',
    rejected: 'bg-red-500/10 text-red-400 border-red-500/30',
};

export default function ArticleComposer({ scope = 'mine' }: { scope?: 'mine' | 'editorial' }) {
    const [articles, setArticles] = useState<ArticleItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const [form, setForm] = useState({
        title: '',
        excerpt: '',
        content: '',
        coverImage: '',
        category: 'article',
        language: 'ml',
    });

    const loadArticles = async () => {
        try {
            const res = await fetch(`/api/articles?scope=${scope}`);
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) {
                setArticles(json.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadArticles();
    }, [scope]);

    const resetForm = () => {
        setEditingId(null);
        setForm({
            title: '',
            excerpt: '',
            content: '',
            coverImage: '',
            category: 'article',
            language: 'ml',
        });
    };

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        setMessage(null);
        try {
            const url = await uploadMediaFile(file);
            setForm((prev) => ({ ...prev, coverImage: url }));
        } catch (err) {
            setMessage({
                type: 'error',
                text: err instanceof Error ? err.message : 'Cover upload failed',
            });
        } finally {
            setUploading(false);
        }
    };

    const submitArticle = async (targetStatus: 'draft' | 'submitted') => {
        if (!form.title.trim() || !form.content.trim()) {
            setMessage({ type: 'error', text: 'Title and article content are required.' });
            return;
        }
        setSaving(true);
        setMessage(null);
        try {
            const url = editingId ? `/api/articles/${editingId}` : '/api/articles';
            const method = editingId ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...form, status: targetStatus }),
            });
            const json = await res.json();
            if (!res.ok || !json.success) {
                throw new Error(json.error || 'Failed to save article');
            }
            setMessage({
                type: 'success',
                text:
                    targetStatus === 'submitted'
                        ? 'Article submitted for review!'
                        : 'Draft saved successfully.',
            });
            resetForm();
            await loadArticles();
        } catch (err) {
            setMessage({
                type: 'error',
                text: err instanceof Error ? err.message : 'Save failed',
            });
        } finally {
            setSaving(false);
        }
    };

    const startEdit = (article: ArticleItem) => {
        setEditingId(article._id);
        setForm({
            title: article.title,
            excerpt: article.excerpt || '',
            content: article.content,
            coverImage: article.coverImage || '',
            category: article.category || 'article',
            language: article.language || 'ml',
        });
        setMessage(null);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this article draft?')) return;
        try {
            const res = await fetch(`/api/articles/${id}`, { method: 'DELETE' });
            const json = await res.json();
            if (!res.ok || !json.success) {
                throw new Error(json.error || 'Delete failed');
            }
            await loadArticles();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Delete failed');
        }
    };

    return (
        <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
                <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 sticky top-24">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                            <Plus className="w-5 h-5 text-emerald-500" />
                            <span>{editingId ? 'Edit Submission' : 'Write New Article'}</span>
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

                    {message && (
                        <div
                            className={`mb-4 px-4 py-3 rounded-lg text-xs border ${
                                message.type === 'success'
                                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                                    : 'bg-red-500/10 border-red-500/30 text-red-300'
                            }`}
                        >
                            {message.text}
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Title</label>
                            <input
                                type="text"
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                placeholder="Article heading..."
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Category</label>
                                <select
                                    value={form.category}
                                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                                >
                                    <option value="article">Article (ലേഖനം)</option>
                                    <option value="poem">Poem (കവിത)</option>
                                    <option value="history">History (ചരിത്രം)</option>
                                    <option value="study">Study (പഠനം)</option>
                                    <option value="interview">Interview (അഭിമുഖം)</option>
                                    <option value="general">General (മറ്റുള്ളവ)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Language</label>
                                <select
                                    value={form.language}
                                    onChange={(e) => setForm({ ...form, language: e.target.value })}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                                >
                                    <option value="ml">Malayalam</option>
                                    <option value="en">English</option>
                                    <option value="ar">Arabic</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Summary / Excerpt</label>
                            <textarea
                                rows={2}
                                value={form.excerpt}
                                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                                placeholder="Brief 1-2 line summary..."
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Cover Image (Optional)</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="url"
                                    value={form.coverImage}
                                    onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                                    placeholder="https://... or upload"
                                    className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:border-emerald-500 focus:outline-none"
                                />
                                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white shrink-0">
                                    {uploading ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                        <Upload className="w-3.5 h-3.5" />
                                    )}
                                    <span>Upload</span>
                                    <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                                </label>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Article Content</label>
                            <textarea
                                rows={9}
                                value={form.content}
                                onChange={(e) => setForm({ ...form, content: e.target.value })}
                                placeholder="Write full article body here... Separate paragraphs with a blank line."
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white text-sm leading-relaxed focus:border-emerald-500 focus:outline-none"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-2">
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => submitArticle('draft')}
                                className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium transition-colors disabled:opacity-50"
                            >
                                Save Draft
                            </button>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => submitArticle('submitted')}
                                className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                            >
                                <Send className="w-4 h-4" />
                                <span>{saving ? 'Sending...' : 'Submit for Review'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="lg:col-span-7">
                <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                    <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-emerald-500" />
                        <span>Submissions ({articles.length})</span>
                    </h2>

                    {loading ? (
                        <div className="text-center py-12 text-slate-500 flex items-center justify-center gap-2">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Loading submissions...</span>
                        </div>
                    ) : articles.length === 0 ? (
                        <div className="text-center py-12 text-slate-500 text-sm">
                            No articles yet. Start writing on the left!
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {articles.map((item) => {
                                const canEdit = item.status === 'draft' || item.status === 'revision_requested';
                                const canDelete = item.status === 'draft' || item.status === 'submitted';
                                return (
                                    <div
                                        key={item._id}
                                        className="bg-slate-950 border border-slate-800 rounded-xl p-4 sm:p-5"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                                    <span
                                                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                                                            STATUS_BADGES[item.status] || STATUS_BADGES.draft
                                                        }`}
                                                    >
                                                        {item.status.replace(/_/g, ' ')}
                                                    </span>
                                                    <span className="text-xs text-slate-500">
                                                        {item.category} • {item.readTimeMinutes} min
                                                    </span>
                                                </div>
                                                <h3 className="text-base font-semibold text-white">{item.title}</h3>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {item.status === 'published' && (
                                                    <Link
                                                        href={`/read/${item.slug}`}
                                                        className="px-3 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-400 text-xs font-medium hover:bg-emerald-600/30"
                                                    >
                                                        Read Live
                                                    </Link>
                                                )}
                                                {canEdit && (
                                                    <button
                                                        type="button"
                                                        onClick={() => startEdit(item)}
                                                        className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-emerald-400"
                                                        title="Edit"
                                                    >
                                                        <Edit3 className="w-4 h-4" />
                                                    </button>
                                                )}
                                                {canDelete && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(item._id)}
                                                        className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {item.excerpt && (
                                            <p className="text-xs text-slate-400 line-clamp-2 mb-2">{item.excerpt}</p>
                                        )}

                                        {Array.isArray(item.reviewNotes) && item.reviewNotes.length > 0 && (
                                            <div className="mt-3 pt-3 border-t border-slate-800 space-y-1.5">
                                                <p className="text-[11px] font-semibold text-amber-400">
                                                    Review Feedback:
                                                </p>
                                                {item.reviewNotes.map((rn, idx) => (
                                                    <p key={idx} className="text-xs text-slate-400">
                                                        <span className="text-slate-300 font-medium">
                                                            {rn.reviewerName} ({rn.role}):
                                                        </span>{' '}
                                                        {rn.note}
                                                    </p>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
