'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    CheckCircle,
    Edit3,
    Eye,
    FileText,
    FileUp,
    History,
    ImagePlus,
    Loader2,
    Plus,
    Rocket,
    Trash2,
    Upload,
    X,
} from 'lucide-react';
import { uploadMediaFile } from '@/lib/upload-client';
import RichTextEditor from './RichTextEditor';

interface OptionItem {
    _id: string;
    name: string;
    nameMl?: string;
    photo?: string;
    serialNumber?: number;
}

interface IssueOption {
    _id: string;
    title: string;
    issueNumber: number;
    volume: number;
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
    imageCaption?: string;
    additionalImages?: string[];
    documentUrl?: string;
    documentType?: string;
    category: string;
    categoryId?: { _id: string } | string;
    additionalCategoryIds?: Array<{ _id: string } | string>;
    language: string;
    authorName: string;
    authorPhoto?: string;
    authorProfileId?: { _id: string } | string;
    darsId?: { _id: string; name?: string } | string;
    issueId?: { _id: string; title?: string } | string;
    references?: string[];
    quotations?: string[];
    tags?: string[];
    seoTitle?: string;
    metaDescription?: string;
    isFeatured?: boolean;
    isEditorsChoice?: boolean;
    isTrending?: boolean;
    currentVersion?: number;
    status: string;
    readTimeMinutes: number;
    publishedAt?: string;
    createdAt: string;
}

const STATUS_BADGES: Record<string, string> = {
    draft: 'bg-slate-800 text-slate-300 border-slate-700',
    approved: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    scheduled: 'bg-purple-500/10 text-purple-300 border-purple-500/30',
    published: 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40',
    archived: 'bg-slate-800 text-slate-400 border-slate-700',
};

export default function ArticleComposer({ canPublish = true }: { canPublish?: boolean }) {
    const [articles, setArticles] = useState<ArticleItem[]>([]);
    const [categories, setCategories] = useState<OptionItem[]>([]);
    const [authors, setAuthors] = useState<OptionItem[]>([]);
    const [darsList, setDarsList] = useState<OptionItem[]>([]);
    const [issues, setIssues] = useState<IssueOption[]>([]);

    const [loading, setLoading] = useState(true);
    const [uploadingCover, setUploadingCover] = useState(false);
    const [uploadingAuthorPhoto, setUploadingAuthorPhoto] = useState(false);
    const [uploadingGallery, setUploadingGallery] = useState(false);
    const [uploadingDoc, setUploadingDoc] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editorKey, setEditorKey] = useState(0);
    const [statusFilter, setStatusFilter] = useState('all');
    const [previewOpen, setPreviewOpen] = useState(false);
    const [versionsForId, setVersionsForId] = useState<string | null>(null);
    const [versions, setVersions] = useState<ArticleVersionItem[]>([]);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const [form, setForm] = useState({
        title: '',
        subtitle: '',
        category: 'General',
        categoryId: '',
        additionalCategoryIds: [] as string[],
        authorName: '',
        authorProfileId: '',
        authorPhoto: '',
        darsId: '',
        issueId: '',
        language: 'ml',
        coverImage: '',
        imageCaption: '',
        additionalImages: [] as string[],
        documentUrl: '',
        documentType: '' as '' | 'docx' | 'pdf',
        content: '',
        contentHtml: '',
        excerpt: '',
        quotationsText: '',
        tagsText: '',
        referencesText: '',
        seoTitle: '',
        metaDescription: '',
        publishedAt: '',
        status: 'draft',
        isFeatured: false,
        isEditorsChoice: false,
        isTrending: false,
    });

    const loadAll = async () => {
        try {
            const [artRes, catRes, auRes, dRes, issRes] = await Promise.all([
                fetch('/api/articles?scope=editorial'),
                fetch('/api/categories?all=true'),
                fetch('/api/authors?all=true'),
                fetch('/api/dars?all=true'),
                fetch('/api/issues?all=true'),
            ]);
            const [artJson, catJson, auJson, dJson, issJson] = await Promise.all([
                artRes.json(),
                catRes.json(),
                auRes.json(),
                dRes.json(),
                issRes.json(),
            ]);
            if (artJson.success && Array.isArray(artJson.data)) setArticles(artJson.data);
            if (catJson.success && Array.isArray(catJson.data)) setCategories(catJson.data);
            if (auJson.success && Array.isArray(auJson.data)) setAuthors(auJson.data);
            if (dJson.success && Array.isArray(dJson.data)) setDarsList(dJson.data);
            if (issJson.success && Array.isArray(issJson.data)) setIssues(issJson.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        Promise.all([
            fetch('/api/articles?scope=editorial'),
            fetch('/api/categories?all=true'),
            fetch('/api/authors?all=true'),
            fetch('/api/dars?all=true'),
            fetch('/api/issues?all=true'),
        ])
            .then(async ([artRes, catRes, auRes, dRes, issRes]) => {
                const [artJson, catJson, auJson, dJson, issJson] = await Promise.all([
                    artRes.json(),
                    catRes.json(),
                    auRes.json(),
                    dRes.json(),
                    issRes.json(),
                ]);
                if (!active) return;
                if (artJson.success && Array.isArray(artJson.data)) setArticles(artJson.data);
                if (catJson.success && Array.isArray(catJson.data)) {
                    setCategories(catJson.data);
                    if (catJson.data[0]) {
                        setForm((prev) => ({
                            ...prev,
                            categoryId: prev.categoryId || catJson.data[0]._id,
                            category: prev.categoryId ? prev.category : catJson.data[0].nameMl || catJson.data[0].name,
                        }));
                    }
                }
                if (auJson.success && Array.isArray(auJson.data)) setAuthors(auJson.data);
                if (dJson.success && Array.isArray(dJson.data)) setDarsList(dJson.data);
                if (issJson.success && Array.isArray(issJson.data)) setIssues(issJson.data);
            })
            .catch(() => {})
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const resetForm = () => {
        setEditingId(null);
        setEditorKey((k) => k + 1);
        setForm({
            title: '',
            subtitle: '',
            category: categories[0]?.nameMl || categories[0]?.name || 'General',
            categoryId: categories[0]?._id || '',
            additionalCategoryIds: [],
            authorName: '',
            authorProfileId: '',
            authorPhoto: '',
            darsId: '',
            issueId: '',
            language: 'ml',
            coverImage: '',
            imageCaption: '',
            additionalImages: [],
            documentUrl: '',
            documentType: '',
            content: '',
            contentHtml: '',
            excerpt: '',
            quotationsText: '',
            tagsText: '',
            referencesText: '',
            seoTitle: '',
            metaDescription: '',
            publishedAt: '',
            status: 'draft',
            isFeatured: false,
            isEditorsChoice: false,
            isTrending: false,
        });
    };

    const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingCover(true);
        try {
            const url = await uploadMediaFile(file, { category: 'article' });
            setForm((prev) => ({ ...prev, coverImage: url }));
        } catch (err) {
            setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Cover upload failed' });
        } finally {
            setUploadingCover(false);
        }
    };

    const handleAuthorPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingAuthorPhoto(true);
        try {
            const url = await uploadMediaFile(file, { category: 'author' });
            setForm((prev) => ({ ...prev, authorPhoto: url }));
        } catch (err) {
            setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Photo upload failed' });
        } finally {
            setUploadingAuthorPhoto(false);
        }
    };

    const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingGallery(true);
        try {
            const url = await uploadMediaFile(file, { category: 'article' });
            setForm((prev) => ({ ...prev, additionalImages: [...prev.additionalImages, url] }));
        } catch (err) {
            setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gallery upload failed' });
        } finally {
            setUploadingGallery(false);
        }
    };

    const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingDoc(true);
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

    const toggleAdditionalCategory = (catId: string) => {
        setForm((prev) => ({
            ...prev,
            additionalCategoryIds: prev.additionalCategoryIds.includes(catId)
                ? prev.additionalCategoryIds.filter((c) => c !== catId)
                : [...prev.additionalCategoryIds, catId],
        }));
    };

    const saveArticle = async (overrideStatus?: string) => {
        if (!form.title.trim()) {
            setMessage({ type: 'error', text: 'Article title is required.' });
            return;
        }
        if (!form.content.trim() && !form.documentUrl.trim()) {
            setMessage({ type: 'error', text: 'Enter article content or attach a PDF/DOCX file.' });
            return;
        }

        const targetStatus = overrideStatus || form.status;
        setSaving(true);
        setMessage(null);
        try {
            const url = editingId ? `/api/articles/${editingId}` : '/api/articles';
            const method = editingId ? 'PUT' : 'POST';
            const payload = {
                title: form.title,
                subtitle: form.subtitle,
                category: form.category,
                categoryId: form.categoryId || undefined,
                additionalCategoryIds: form.additionalCategoryIds,
                authorName: form.authorName || undefined,
                authorProfileId: form.authorProfileId || undefined,
                authorPhoto: form.authorPhoto,
                darsId: form.darsId || undefined,
                issueId: form.issueId || undefined,
                language: form.language,
                coverImage: form.coverImage,
                imageCaption: form.imageCaption,
                additionalImages: form.additionalImages,
                documentUrl: form.documentUrl,
                documentType: form.documentType,
                content: form.content || `Document uploaded (${form.documentType.toUpperCase()})`,
                contentHtml: form.contentHtml,
                excerpt: form.excerpt,
                quotations: form.quotationsText.split('\n').map((s) => s.trim()).filter(Boolean),
                tags: form.tagsText.split(',').map((s) => s.trim()).filter(Boolean),
                references: form.referencesText.split('\n').map((s) => s.trim()).filter(Boolean),
                seoTitle: form.seoTitle,
                metaDescription: form.metaDescription,
                publishedAt: form.publishedAt || undefined,
                isFeatured: form.isFeatured,
                isEditorsChoice: form.isEditorsChoice,
                isTrending: form.isTrending,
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
                text: `Article saved (${json.data?.status || targetStatus}).`,
            });
            resetForm();
            await loadAll();
        } catch (err) {
            setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Save failed' });
        } finally {
            setSaving(false);
        }
    };

    const quickSetStatus = async (id: string, status: string) => {
        try {
            const res = await fetch(`/api/articles/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status }),
            });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Failed');
            await loadAll();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Status update failed');
        }
    };

    const startEdit = (article: ArticleItem) => {
        const catId =
            article.categoryId && typeof article.categoryId === 'object'
                ? article.categoryId._id
                : article.categoryId || '';
        const extraCatIds = Array.isArray(article.additionalCategoryIds)
            ? article.additionalCategoryIds.map((c) => (typeof c === 'object' ? c._id : c))
            : [];
        const authorProfId =
            article.authorProfileId && typeof article.authorProfileId === 'object'
                ? article.authorProfileId._id
                : article.authorProfileId || '';
        const darsIdVal =
            article.darsId && typeof article.darsId === 'object'
                ? article.darsId._id
                : article.darsId || '';
        const issueIdVal =
            article.issueId && typeof article.issueId === 'object'
                ? article.issueId._id
                : article.issueId || '';

        setEditingId(article._id);
        setEditorKey((k) => k + 1);
        setForm({
            title: article.title,
            subtitle: article.subtitle || '',
            category: article.category || 'General',
            categoryId: String(catId),
            additionalCategoryIds: extraCatIds,
            authorName: article.authorName || '',
            authorProfileId: String(authorProfId),
            authorPhoto: article.authorPhoto || '',
            darsId: String(darsIdVal),
            issueId: String(issueIdVal),
            language: article.language || 'ml',
            coverImage: article.coverImage || '',
            imageCaption: article.imageCaption || '',
            additionalImages: Array.isArray(article.additionalImages) ? article.additionalImages : [],
            documentUrl: article.documentUrl || '',
            documentType: (article.documentType as '' | 'docx' | 'pdf') || '',
            content: article.content || '',
            contentHtml: article.contentHtml || '',
            excerpt: article.excerpt || '',
            quotationsText: (article.quotations || []).join('\n'),
            tagsText: (article.tags || []).join(', '),
            referencesText: (article.references || []).join('\n'),
            seoTitle: article.seoTitle || '',
            metaDescription: article.metaDescription || '',
            publishedAt: article.publishedAt ? article.publishedAt.slice(0, 10) : '',
            status: article.status || 'draft',
            isFeatured: Boolean(article.isFeatured),
            isEditorsChoice: Boolean(article.isEditorsChoice),
            isTrending: Boolean(article.isTrending),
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
        if (!confirm('Safely delete this article and its version history?')) return;
        try {
            const res = await fetch(`/api/articles/${id}`, { method: 'DELETE' });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Delete failed');
            if (editingId === id) resetForm();
            await loadAll();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Delete failed');
        }
    };

    const visibleArticles =
        statusFilter === 'all' ? articles : articles.filter((a) => a.status === statusFilter);

    return (
        <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7">
                <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                            <Plus className="w-5 h-5 text-emerald-500" />
                            <span>{editingId ? 'Edit Article' : 'Create Committee Article'}</span>
                        </h2>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setPreviewOpen(true)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white cursor-pointer"
                            >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Preview</span>
                            </button>
                            {editingId && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="text-xs text-slate-400 hover:text-white cursor-pointer"
                                >
                                    Cancel Edit
                                </button>
                            )}
                        </div>
                    </div>

                    {message && (
                        <div
                            className={`px-4 py-3 rounded-lg text-xs border ${
                                message.type === 'success'
                                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                                    : 'bg-red-500/10 border-red-500/30 text-red-300'
                            }`}
                        >
                            {message.text}
                        </div>
                    )}

                    <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Article Title *</label>
                            <input
                                type="text"
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                placeholder="Article heading..."
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-white text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Subtitle</label>
                            <input
                                type="text"
                                value={form.subtitle}
                                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                                placeholder="Optional subtitle"
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-white text-sm"
                            />
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Main Category</label>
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
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                            >
                                <option value="">Select Category</option>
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
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                            >
                                <option value="ml">Malayalam (മലയാളം)</option>
                                <option value="ar">Arabic (العربية)</option>
                                <option value="en">English</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Monthly Edition</label>
                            <select
                                value={form.issueId}
                                onChange={(e) => setForm({ ...form, issueId: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                            >
                                <option value="">Unassigned</option>
                                {issues.map((iss) => (
                                    <option key={iss._id} value={iss._id}>
                                        Vol.{iss.volume} #{iss.issueNumber} — {iss.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {categories.length > 0 && (
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1.5">
                                Additional Categories (Optional)
                            </label>
                            <div className="flex flex-wrap gap-1.5">
                                {categories
                                    .filter((c) => c._id !== form.categoryId)
                                    .map((c) => {
                                        const active = form.additionalCategoryIds.includes(c._id);
                                        return (
                                            <button
                                                key={c._id}
                                                type="button"
                                                onClick={() => toggleAdditionalCategory(c._id)}
                                                className={`px-2.5 py-1 rounded-full text-[11px] border transition-colors cursor-pointer ${
                                                    active
                                                        ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40'
                                                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                                                }`}
                                            >
                                                {c.nameMl || c.name}
                                            </button>
                                        );
                                    })}
                            </div>
                        </div>
                    )}

                    <div className="grid sm:grid-cols-3 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Author Profile</label>
                            <select
                                value={form.authorProfileId}
                                onChange={(e) => {
                                    const au = authors.find((a) => a._id === e.target.value);
                                    setForm((prev) => ({
                                        ...prev,
                                        authorProfileId: e.target.value,
                                        authorName: au ? au.name : prev.authorName,
                                        authorPhoto: au?.photo || prev.authorPhoto,
                                    }));
                                }}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                            >
                                <option value="">Custom Author</option>
                                {authors.map((a) => (
                                    <option key={a._id} value={a._id}>
                                        {a.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Author Name</label>
                            <input
                                type="text"
                                value={form.authorName}
                                onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                                placeholder="Author full name"
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Associated Dars</label>
                            <select
                                value={form.darsId}
                                onChange={(e) => setForm({ ...form, darsId: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                            >
                                <option value="">None / General</option>
                                {darsList.map((d) => (
                                    <option key={d._id} value={d._id}>
                                        {d.serialNumber ? `#${d.serialNumber} ` : ''}
                                        {d.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Author Photo</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="url"
                                    value={form.authorPhoto}
                                    onChange={(e) => setForm({ ...form, authorPhoto: e.target.value })}
                                    placeholder="https://..."
                                    className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                                />
                                <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-800 text-xs text-white shrink-0">
                                    {uploadingAuthorPhoto ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                        <Upload className="w-3.5 h-3.5" />
                                    )}
                                    <input type="file" accept="image/*" onChange={handleAuthorPhotoUpload} className="hidden" />
                                </label>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Featured Image</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="text"
                                    value={form.coverImage}
                                    onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                                    placeholder="/images/articles/... or https://..."
                                    className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                                />
                                <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-800 text-xs text-white shrink-0 hover:bg-slate-700 transition-colors">
                                    {uploadingCover ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                        <Upload className="w-3.5 h-3.5" />
                                    )}
                                    <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                                </label>
                                {form.coverImage && (
                                    <button
                                        type="button"
                                        onClick={() => setForm({ ...form, coverImage: '' })}
                                        aria-label="Remove featured image"
                                        className="p-2 rounded-lg bg-slate-800 hover:bg-rose-600/30 text-slate-300 hover:text-rose-200 transition-colors cursor-pointer shrink-0"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>
                            {form.coverImage && (
                                <div className="mt-2 relative w-full max-w-[260px] aspect-[16/9] rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                                    <img
                                        src={form.coverImage}
                                        alt="Featured image preview"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Image Caption</label>
                            <input
                                type="text"
                                value={form.imageCaption}
                                onChange={(e) => setForm({ ...form, imageCaption: e.target.value })}
                                placeholder="Featured image caption..."
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Attached PDF / DOCX</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="url"
                                    value={form.documentUrl}
                                    onChange={(e) => setForm({ ...form, documentUrl: e.target.value })}
                                    placeholder="PDF or DOCX URL"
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

                    {/* Image Gallery */}
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="text-xs font-medium text-slate-500">
                                Additional Images / Gallery ({form.additionalImages.length})
                            </label>
                            <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-white">
                                {uploadingGallery ? <Loader2 className="w-3 h-3 animate-spin" /> : <ImagePlus className="w-3 h-3" />}
                                <span>Add Image</span>
                                <input type="file" accept="image/*" onChange={handleGalleryUpload} className="hidden" />
                            </label>
                        </div>
                        {form.additionalImages.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {form.additionalImages.map((imgUrl, idx) => (
                                    <div key={idx} className="relative w-16 h-16 rounded-lg overflow-hidden border border-slate-800">
                                        <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    additionalImages: prev.additionalImages.filter((_, i) => i !== idx),
                                                }))
                                            }
                                            className="absolute top-0.5 right-0.5 p-0.5 rounded-full bg-slate-950/80 text-white hover:text-red-400"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">
                            Rich Text Article Content (TipTap)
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
                            <label className="block text-xs font-medium text-slate-500 mb-1">Summary / Excerpt</label>
                            <textarea
                                rows={2}
                                value={form.excerpt}
                                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">
                                Pull Quotations (One per line)
                            </label>
                            <textarea
                                rows={2}
                                value={form.quotationsText}
                                onChange={(e) => setForm({ ...form, quotationsText: e.target.value })}
                                placeholder="Key quote..."
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                            />
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">
                                Tags (Comma separated)
                            </label>
                            <input
                                type="text"
                                value={form.tagsText}
                                onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                                placeholder="fiqh, history, suffa"
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">
                                Publication Date
                            </label>
                            <input
                                type="date"
                                value={form.publishedAt}
                                onChange={(e) => setForm({ ...form, publishedAt: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                            />
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">SEO Title</label>
                            <input
                                type="text"
                                value={form.seoTitle}
                                onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">SEO Description</label>
                            <input
                                type="text"
                                value={form.metaDescription}
                                onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                            />
                        </div>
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
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                        />
                    </div>

                    {/* Highlights & Status */}
                    <div className="grid sm:grid-cols-4 gap-2 pt-1">
                        <label className="flex items-center gap-2 text-xs text-slate-300 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.isFeatured}
                                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                            />
                            <span>Featured</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs text-slate-300 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.isEditorsChoice}
                                onChange={(e) => setForm({ ...form, isEditorsChoice: e.target.checked })}
                            />
                            <span>Editor&apos;s Choice</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs text-slate-300 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.isTrending}
                                onChange={(e) => setForm({ ...form, isTrending: e.target.checked })}
                            />
                            <span>Trending</span>
                        </label>
                        <select
                            value={form.status}
                            onChange={(e) => setForm({ ...form, status: e.target.value })}
                            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white"
                        >
                            <option value="draft">Draft</option>
                            <option value="approved">Approved</option>
                            <option value="scheduled">Scheduled</option>
                            {canPublish && <option value="published">Published</option>}
                        </select>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-1">
                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => saveArticle('draft')}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium cursor-pointer"
                        >
                            Save Draft
                        </button>
                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => saveArticle()}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold cursor-pointer"
                        >
                            {saving ? 'Saving...' : 'Save Status'}
                        </button>
                        {canPublish && (
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => saveArticle('published')}
                                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Rocket className="w-4 h-4" />
                                <span>Publish Now</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="lg:col-span-5">
                <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                            <FileText className="w-5 h-5 text-emerald-500" />
                            <span>Articles ({visibleArticles.length})</span>
                        </h2>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        >
                            <option value="all">All Statuses</option>
                            <option value="draft">Drafts</option>
                            <option value="approved">Approved</option>
                            <option value="scheduled">Scheduled</option>
                            <option value="published">Published</option>
                        </select>
                    </div>

                    {loading ? (
                        <div className="text-center py-12 text-slate-500 flex items-center justify-center gap-2">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Loading articles...</span>
                        </div>
                    ) : visibleArticles.length === 0 ? (
                        <p className="text-center py-12 text-slate-500 text-sm">No articles found.</p>
                    ) : (
                        <div className="space-y-3 max-h-[760px] overflow-y-auto pr-1">
                            {visibleArticles.map((item) => (
                                <div key={item._id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                                                        STATUS_BADGES[item.status] || STATUS_BADGES.draft
                                                    }`}
                                                >
                                                    {item.status}
                                                </span>
                                                {item.isFeatured && (
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/15 text-amber-300">
                                                        Featured
                                                    </span>
                                                )}
                                                {item.isEditorsChoice && (
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/15 text-emerald-300">
                                                        Editor&apos;s Choice
                                                    </span>
                                                )}
                                                {item.isTrending && (
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-sky-500/15 text-sky-300">
                                                        Trending
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                                            <p className="text-[11px] text-slate-400">
                                                {item.authorName} • {item.category} • {item.language.toUpperCase()}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => viewVersions(item._id)}
                                                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-emerald-400 cursor-pointer"
                                                title="Version History"
                                            >
                                                <History className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => startEdit(item)}
                                                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-emerald-400 cursor-pointer"
                                                title="Edit Article"
                                            >
                                                <Edit3 className="w-3.5 h-3.5" />
                                            </button>
                                            {(item.status !== 'published' || canPublish) && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(item._id)}
                                                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400 cursor-pointer"
                                                    title="Delete Article"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2 pt-1">
                                        {item.status === 'published' ? (
                                            <>
                                                <Link
                                                    href={`/magazine/articles/${item.slug}`}
                                                    target="_blank"
                                                    className="px-2.5 py-1 rounded-lg bg-emerald-600/20 text-emerald-300 text-[11px] font-medium"
                                                >
                                                    View Live
                                                </Link>
                                                {canPublish && (
                                                    <button
                                                        type="button"
                                                        onClick={() => quickSetStatus(item._id, 'draft')}
                                                        className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-amber-300 text-[11px] cursor-pointer"
                                                    >
                                                        Unpublish
                                                    </button>
                                                )}
                                            </>
                                        ) : (
                                            canPublish && (
                                                <button
                                                    type="button"
                                                    onClick={() => quickSetStatus(item._id, 'published')}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-medium cursor-pointer"
                                                >
                                                    <CheckCircle className="w-3 h-3" />
                                                    <span>Publish</span>
                                                </button>
                                            )
                                        )}
                                    </div>

                                    {versionsForId === item._id && (
                                        <div className="mt-2 pt-2 border-t border-slate-800 space-y-1">
                                            <p className="text-[11px] font-semibold text-emerald-400">Version History:</p>
                                            {versions.map((v) => (
                                                <p key={v._id} className="text-[11px] text-slate-400">
                                                    v{v.versionNumber} — {v.editedByName} ({v.note})
                                                </p>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {previewOpen && (
                <div
                    className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={() => setPreviewOpen(false)}
                >
                    <div
                        className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-3xl max-w-3xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-5"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                                Article Preview ({form.status})
                            </span>
                            <button
                                type="button"
                                onClick={() => setPreviewOpen(false)}
                                className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold leading-snug">
                            {form.title || 'Untitled Article'}
                        </h1>
                        {form.subtitle && <p className="text-slate-500 text-base">{form.subtitle}</p>}
                        {form.coverImage && (
                            <figure className="space-y-2">
                                <img
                                    src={form.coverImage}
                                    alt={form.title}
                                    className="w-full max-h-80 object-cover rounded-2xl"
                                />
                                {form.imageCaption && (
                                    <figcaption className="text-xs text-slate-500 text-center">
                                        {form.imageCaption}
                                    </figcaption>
                                )}
                            </figure>
                        )}
                        <div
                            dir={form.language === 'ar' ? 'rtl' : 'ltr'}
                            className="prose dark:prose-invert max-w-none leading-relaxed"
                            dangerouslySetInnerHTML={{
                                __html: form.contentHtml || `<p>${form.content || ''}</p>`,
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
