'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    Edit3,
    FileText,
    FileUp,
    History,
    Loader2,
    Plus,
    Send,
    Trash2,
    Upload,
} from 'lucide-react';
import { uploadMediaFile } from '@/lib/upload-client';
import RichTextEditor from './RichTextEditor';

interface ReviewNote {
    reviewerName: string;
    role: string;
    note: string;
    isInternal?: boolean;
    decision?: string;
    createdAt: string;
}

interface CategoryOption {
    _id: string;
    name: string;
    nameMl?: string;
    slug: string;
}

interface ArticleVersionItem {
    _id: string;
    versionNumber: number;
    title: string;
    editedByName: string;
    note: string;
    createdAt: string;
}

interface ArticleItem {
    _id: string;
    title: string;
    subtitle?: string;
    slug: string;
    excerpt: string;
    content: string;
    contentHtml?: string;
    coverImage?: string;
    documentUrl?: string;
    documentType?: string;
    category: string;
    categoryId?: { _id: string } | string;
    language: string;
    authorName: string;
    references?: string[];
    originalityDeclared?: boolean;
    currentVersion?: number;
    status: string;
    readTimeMinutes: number;
    reviewNotes?: ReviewNote[];
    createdAt: string;
}

const STATUS_BADGES: Record<string, string> = {
    draft: 'bg-slate-800 text-slate-300 border-slate-700',
    submitted: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    resubmitted: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
    coordinator_approved: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    under_review: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
    in_review: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
    revision_requested: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    revision_required: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    approved: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    scheduled: 'bg-purple-500/10 text-purple-300 border-purple-500/30',
    published: 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40',
    rejected: 'bg-red-500/10 text-red-400 border-red-500/30',
};

export default function ArticleComposer({
    scope = 'mine',
}: {
    scope?: 'mine' | 'dars' | 'editorial';
}) {
    const [articles, setArticles] = useState<ArticleItem[]>([]);
    const [categories, setCategories] = useState<CategoryOption[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploadingCover, setUploadingCover] = useState(false);
    const [uploadingDoc, setUploadingDoc] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editorKey, setEditorKey] = useState(0);
    const [versionsForId, setVersionsForId] = useState<string | null>(null);
    const [versions, setVersions] = useState<ArticleVersionItem[]>([]);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const [form, setForm] = useState({
        title: '',
        subtitle: '',
        authorName: '',
        excerpt: '',
        content: '',
        contentHtml: '',
        coverImage: '',
        documentUrl: '',
        documentType: '' as '' | 'docx' | 'pdf',
        category: 'Religious Knowledge',
        categoryId: '',
        language: 'ml',
        referencesText: '',
        originalityDeclared: false,
    });

    const loadAll = async () => {
        try {
            const [artRes, catRes] = await Promise.all([
                fetch(`/api/articles?scope=${scope}`),
                fetch('/api/categories'),
            ]);
            const artJson = await artRes.json();
            const catJson = await catRes.json();
            if (artJson.success && Array.isArray(artJson.data)) setArticles(artJson.data);
            if (catJson.success && Array.isArray(catJson.data)) {
                setCategories(catJson.data);
                if (!form.categoryId && catJson.data[0]) {
                    setForm((prev) => ({
                        ...prev,
                        categoryId: catJson.data[0]._id,
                        category: catJson.data[0].nameMl || catJson.data[0].name,
                    }));
                }
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAll();
    }, [scope]);

    const resetForm = () => {
        setEditingId(null);
        setEditorKey((k) => k + 1);
        setForm({
            title: '',
            subtitle: '',
            authorName: '',
            excerpt: '',
            content: '',
            contentHtml: '',
            coverImage: '',
            documentUrl: '',
            documentType: '',
            category: categories[0]?.nameMl || categories[0]?.name || 'General',
            categoryId: categories[0]?._id || '',
            language: 'ml',
            referencesText: '',
            originalityDeclared: false,
        });
    };

    const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingCover(true);
        setMessage(null);
        try {
            const url = await uploadMediaFile(file, { category: 'article' });
            setForm((prev) => ({ ...prev, coverImage: url }));
        } catch (err) {
            setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Cover upload failed' });
        } finally {
            setUploadingCover(false);
        }
    };

    const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingDoc(true);
        setMessage(null);
        try {
            const url = await uploadMediaFile(file, { category: 'document', allowDocument: true });
            const docType = file.type === 'application/pdf' ? 'pdf' : 'docx';
            setForm((prev) => ({ ...prev, documentUrl: url, documentType: docType }));
        } catch (err) {
            setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Document upload failed' });
        } finally {
            setUploadingDoc(false);
        }
    };

    const submitArticle = async (targetStatus: 'draft' | 'submitted') => {
        if (!form.title.trim()) {
            setMessage({ type: 'error', text: 'Title is required.' });
            return;
        }
        if (!form.content.trim() && !form.documentUrl.trim()) {
            setMessage({ type: 'error', text: 'Enter article content or upload a DOCX/PDF file.' });
            return;
        }
        if (targetStatus === 'submitted' && !form.originalityDeclared) {
            setMessage({
                type: 'error',
                text: 'Please confirm the originality declaration before submitting.',
            });
            return;
        }

        setSaving(true);
        setMessage(null);
        try {
            const url = editingId ? `/api/articles/${editingId}` : '/api/articles';
            const method = editingId ? 'PUT' : 'POST';
            const payload = {
                title: form.title,
                subtitle: form.subtitle,
                authorName: form.authorName || undefined,
                excerpt: form.excerpt,
                content: form.content || `Document uploaded (${form.documentType.toUpperCase()})`,
                contentHtml: form.contentHtml,
                coverImage: form.coverImage,
                documentUrl: form.documentUrl,
                documentType: form.documentType,
                category: form.category,
                categoryId: form.categoryId || undefined,
                language: form.language,
                references: form.referencesText
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                originalityDeclared: form.originalityDeclared,
                status: targetStatus,
            };

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const json = await res.json();
            if (!res.ok || !json.success) {
                throw new Error(json.error || 'Failed to save article');
            }
            setMessage({
                type: 'success',
                text: targetStatus === 'submitted' ? 'Article submitted for review!' : 'Draft saved.',
            });
            resetForm();
            await loadAll();
        } catch (err) {
            setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Save failed' });
        } finally {
            setSaving(false);
        }
    };

    const startEdit = (article: ArticleItem) => {
        const catId =
            article.categoryId && typeof article.categoryId === 'object'
                ? article.categoryId._id
                : article.categoryId || '';
        setEditingId(article._id);
        setEditorKey((k) => k + 1);
        setForm({
            title: article.title,
            subtitle: article.subtitle || '',
            authorName: article.authorName || '',
            excerpt: article.excerpt || '',
            content: article.content || '',
            contentHtml: article.contentHtml || '',
            coverImage: article.coverImage || '',
            documentUrl: article.documentUrl || '',
            documentType: (article.documentType as '' | 'docx' | 'pdf') || '',
            category: article.category || 'General',
            categoryId: String(catId),
            language: article.language || 'ml',
            referencesText: (article.references || []).join('\n'),
            originalityDeclared: Boolean(article.originalityDeclared),
        });
        setMessage(null);
    };

    const viewVersions = async (id: string) => {
        if (versionsForId === id) {
            setVersionsForId(null);
            return;
        }
        setVersionsForId(id);
        try {
            const res = await fetch(`/api/articles/${id}/versions`);
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) setVersions(json.data);
        } catch {
            setVersions([]);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this article draft?')) return;
        try {
            const res = await fetch(`/api/articles/${id}`, { method: 'DELETE' });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Delete failed');
            await loadAll();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Delete failed');
        }
    };

    return (
        <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6">
                <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                            <Plus className="w-5 h-5 text-emerald-500" />
                            <span>{editingId ? 'Edit / Revise Submission' : 'New Article Submission'}</span>
                        </h2>
                        {editingId && (
                            <button type="button" onClick={resetForm} className="text-xs text-slate-400 hover:text-white">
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
                        <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Article Title</label>
                                <input
                                    type="text"
                                    value={form.title}
                                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                                    placeholder="Heading..."
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-white text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Author Name</label>
                                <input
                                    type="text"
                                    value={form.authorName}
                                    onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                                    placeholder="Student / Author name"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-white text-sm"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Subtitle (Optional)</label>
                            <input
                                type="text"
                                value={form.subtitle}
                                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-white text-sm"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Category</label>
                                <select
                                    value={form.categoryId}
                                    onChange={(e) => {
                                        const selected = categories.find((c) => c._id === e.target.value);
                                        setForm({
                                            ...form,
                                            categoryId: e.target.value,
                                            category: selected ? selected.nameMl || selected.name : form.category,
                                        });
                                    }}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white text-sm"
                                >
                                    {categories.map((c) => (
                                        <option key={c._id} value={c._id}>
                                            {c.nameMl || c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Language</label>
                                <select
                                    value={form.language}
                                    onChange={(e) => setForm({ ...form, language: e.target.value })}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white text-sm"
                                >
                                    <option value="ml">Malayalam (മലയാളം)</option>
                                    <option value="ar">Arabic (العربية)</option>
                                    <option value="en">English</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">
                                Rich Text Editor (TipTap)
                            </label>
                            <RichTextEditor
                                key={`${editingId || 'new'}-${editorKey}`}
                                initialHtml={form.contentHtml}
                                initialText={form.content}
                                rtl={form.language === 'ar'}
                                onToggleRtl={() =>
                                    setForm((prev) => ({
                                        ...prev,
                                        language: prev.language === 'ar' ? 'ml' : 'ar',
                                    }))
                                }
                                onChange={({ html, text }) =>
                                    setForm((prev) => ({ ...prev, contentHtml: html, content: text }))
                                }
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
                                    <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-800 text-xs text-white shrink-0">
                                        {uploadingCover ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                                        <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                                    </label>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">
                                    DOCX / PDF Upload (Method 2)
                                </label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="url"
                                        value={form.documentUrl}
                                        onChange={(e) => setForm({ ...form, documentUrl: e.target.value })}
                                        placeholder="Uploaded document URL"
                                        className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                                    />
                                    <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-800 text-xs text-white shrink-0">
                                        {uploadingDoc ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileUp className="w-3.5 h-3.5" />}
                                        <input
                                            type="file"
                                            accept=".pdf,.doc,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                            onChange={handleDocumentUpload}
                                            className="hidden"
                                        />
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">
                                Excerpt / Summary (Optional)
                            </label>
                            <textarea
                                rows={2}
                                value={form.excerpt}
                                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-white text-xs"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">
                                References (One per line)
                            </label>
                            <textarea
                                rows={2}
                                value={form.referencesText}
                                onChange={(e) => setForm({ ...form, referencesText: e.target.value })}
                                placeholder="Book / Hadith / Journal citation..."
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-white text-xs"
                            />
                        </div>

                        <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer bg-slate-950 p-3 rounded-xl border border-slate-800">
                            <input
                                type="checkbox"
                                checked={form.originalityDeclared}
                                onChange={(e) => setForm({ ...form, originalityDeclared: e.target.checked })}
                                className="mt-0.5"
                            />
                            <span>
                                I confirm this submission is original work by the named author and has not been plagiarized.
                            </span>
                        </label>

                        <div className="grid grid-cols-2 gap-3 pt-1">
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => submitArticle('draft')}
                                className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium"
                            >
                                Save Draft
                            </button>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => submitArticle('submitted')}
                                className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                            >
                                <Send className="w-4 h-4" />
                                <span>{saving ? 'Sending...' : 'Submit for Review'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="lg:col-span-6">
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
                        <p className="text-center py-12 text-slate-500 text-sm">No submissions yet.</p>
                    ) : (
                        <div className="space-y-4">
                            {articles.map((item) => {
                                const canEdit = ['draft', 'revision_requested', 'revision_required'].includes(
                                    item.status
                                );
                                const canDelete = item.status === 'draft';
                                const publicNotes = (item.reviewNotes || []).filter((rn) => !rn.isInternal);

                                return (
                                    <div key={item._id} className="bg-slate-950 border border-slate-800 rounded-xl p-4">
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
                                                        {item.category} • {item.language.toUpperCase()} • v{item.currentVersion || 1}
                                                    </span>
                                                </div>
                                                <h3 className="text-base font-semibold text-white">{item.title}</h3>
                                                <p className="text-xs text-slate-400">By {item.authorName}</p>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => viewVersions(item._id)}
                                                    className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-emerald-400"
                                                    title="Version History"
                                                >
                                                    <History className="w-4 h-4" />
                                                </button>
                                                {item.status === 'published' && (
                                                    <Link
                                                        href={`/magazine/articles/${item.slug}`}
                                                        className="px-3 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-400 text-xs font-medium"
                                                    >
                                                        View
                                                    </Link>
                                                )}
                                                {canEdit && (
                                                    <button
                                                        type="button"
                                                        onClick={() => startEdit(item)}
                                                        className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-emerald-400"
                                                        title="Edit / Revise"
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

                                        {publicNotes.length > 0 && (
                                            <div className="mt-3 pt-3 border-t border-slate-800 space-y-1">
                                                <p className="text-[11px] font-semibold text-amber-400">
                                                    Editorial Feedback:
                                                </p>
                                                {publicNotes.map((rn, idx) => (
                                                    <p key={idx} className="text-xs text-slate-400">
                                                        <span className="text-slate-300 font-medium">
                                                            {rn.reviewerName}:
                                                        </span>{' '}
                                                        {rn.note}
                                                    </p>
                                                ))}
                                            </div>
                                        )}

                                        {versionsForId === item._id && (
                                            <div className="mt-3 pt-3 border-t border-slate-800 space-y-1.5">
                                                <p className="text-[11px] font-semibold text-emerald-400">
                                                    Version History:
                                                </p>
                                                {versions.map((v) => (
                                                    <p key={v._id} className="text-xs text-slate-400">
                                                        v{v.versionNumber} — {v.editedByName} ({v.note})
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
