'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye, FileText, Loader2, Plus, Save, Trash2, Upload } from 'lucide-react';
import RichTextEditor from './RichTextEditor';
import { uploadMediaFile } from '@/lib/upload-client';

interface SitePageItem {
    _id: string;
    title: string;
    slug: string;
    pageType: 'builtin' | 'custom';
    contentHtml: string;
    featuredImage: string;
    seoTitle: string;
    metaDescription: string;
    isVisible: boolean;
    status: 'draft' | 'published';
}

export default function PagesCmsManager() {
    const [pages, setPages] = useState<SitePageItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState<SitePageItem | null>(null);
    const [saving, setSaving] = useState(false);
    const [uploadingImg, setUploadingImg] = useState(false);
    const [creatingNew, setCreatingNew] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);

    const loadPages = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/pages?all=true', { cache: 'no-store' });
            const json = await res.json();
            if (json?.success && Array.isArray(json.data)) {
                setPages(json.data);
                if (!selected && json.data.length > 0) setSelected(json.data[0]);
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        fetch('/api/pages?all=true', { cache: 'no-store' })
            .then((r) => r.json())
            .then((json) => {
                if (!active) return;
                if (json?.success && Array.isArray(json.data)) {
                    setPages(json.data);
                    if (json.data.length > 0) setSelected(json.data[0]);
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const startCreateNew = () => {
        setCreatingNew(true);
        setSelected({
            _id: '',
            title: '',
            slug: '',
            pageType: 'custom',
            contentHtml: '',
            featuredImage: '',
            seoTitle: '',
            metaDescription: '',
            isVisible: true,
            status: 'draft',
        });
    };

    const handleSave = async (overrideStatus?: 'draft' | 'published') => {
        if (!selected || !selected.title.trim()) {
            alert('Page title is required');
            return;
        }
        setSaving(true);
        try {
            const payload = {
                ...selected,
                status: overrideStatus || selected.status,
            };
            const isNew = creatingNew || !selected._id;
            const res = await fetch(isNew ? '/api/pages' : `/api/pages/${selected._id}`, {
                method: isNew ? 'POST' : 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Failed to save page');
            setCreatingNew(false);
            setSelected(json.data);
            await loadPages();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Save failed');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (page: SitePageItem) => {
        if (page.pageType === 'builtin') {
            alert('Built-in pages cannot be deleted. You can unpublish or hide them instead.');
            return;
        }
        if (!confirm(`Delete custom page "${page.title}"?`)) return;
        const res = await fetch(`/api/pages/${page._id}`, { method: 'DELETE' });
        if (res.ok) {
            setSelected(null);
            await loadPages();
        }
    };

    if (loading) {
        return (
            <div className="py-12 text-center text-slate-500 flex justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Loading website pages...</span>
            </div>
        );
    }

    return (
        <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 h-fit">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                        <FileText className="w-4 h-4 text-emerald-500" />
                        <span>All Website Pages</span>
                    </h2>
                    <button
                        type="button"
                        onClick={startCreateNew}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        <span>New Page</span>
                    </button>
                </div>

                <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-1">
                    {pages.map((p) => (
                        <div
                            key={p._id}
                            onClick={() => {
                                setCreatingNew(false);
                                setSelected(p);
                            }}
                            className={`p-2.5 rounded-xl border cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                                selected?._id === p._id
                                    ? 'bg-emerald-600/15 border-emerald-500/40 text-white'
                                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                            }`}
                        >
                            <div className="min-w-0">
                                <p className="text-xs font-semibold truncate">{p.title}</p>
                                <p className="text-[10px] text-slate-500 truncate">/{p.slug} • {p.status}</p>
                            </div>
                            {p.pageType === 'custom' && (
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        void handleDelete(p);
                                    }}
                                    className="p-1 text-slate-500 hover:text-red-400 cursor-pointer"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                {!selected ? (
                    <p className="text-xs text-slate-400">Select a page to edit or create a new custom page.</p>
                ) : (
                    <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-base font-semibold text-white">
                                {creatingNew ? 'Create Custom Page' : `Edit Page: ${selected.title}`}
                            </h3>
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setPreviewOpen((v) => !v)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-white cursor-pointer"
                                >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>Preview</span>
                                </button>
                                {selected.pageType === 'custom' && selected.status === 'published' && selected.slug && (
                                    <Link
                                        href={`/pages/${selected.slug}`}
                                        target="_blank"
                                        className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-emerald-400 hover:underline"
                                    >
                                        Open Live
                                    </Link>
                                )}
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => void handleSave('draft')}
                                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white cursor-pointer"
                                >
                                    Save Draft
                                </button>
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => void handleSave('published')}
                                    className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
                                >
                                    <Save className="w-3.5 h-3.5" />
                                    <span>{saving ? 'Saving...' : 'Publish'}</span>
                                </button>
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Page Title</label>
                                <input
                                    type="text"
                                    value={selected.title}
                                    onChange={(e) => setSelected({ ...selected, title: e.target.value })}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">URL Slug</label>
                                <input
                                    type="text"
                                    disabled={selected.pageType === 'builtin' && !creatingNew}
                                    value={selected.slug}
                                    onChange={(e) => setSelected({ ...selected, slug: e.target.value })}
                                    placeholder="custom-page-slug"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white disabled:opacity-60"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">SEO Title</label>
                                <input
                                    type="text"
                                    value={selected.seoTitle}
                                    onChange={(e) => setSelected({ ...selected, seoTitle: e.target.value })}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Featured Image</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={selected.featuredImage}
                                        onChange={(e) => setSelected({ ...selected, featuredImage: e.target.value })}
                                        className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                                    />
                                    <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800 text-xs text-white cursor-pointer">
                                        <Upload className="w-3.5 h-3.5" />
                                        <span>{uploadingImg ? '...' : 'Upload'}</span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={async (e) => {
                                                const file = e.target.files?.[0];
                                                if (!file) return;
                                                setUploadingImg(true);
                                                try {
                                                    const url = await uploadMediaFile(file, { category: 'general' });
                                                    setSelected((p) => (p ? { ...p, featuredImage: url } : p));
                                                } finally {
                                                    setUploadingImg(false);
                                                }
                                            }}
                                        />
                                    </label>
                                </div>
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs text-slate-400 mb-1">Meta Description</label>
                                <input
                                    type="text"
                                    value={selected.metaDescription}
                                    onChange={(e) => setSelected({ ...selected, metaDescription: e.target.value })}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                                />
                            </div>
                        </div>

                        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={selected.isVisible}
                                onChange={(e) => setSelected({ ...selected, isVisible: e.target.checked })}
                            />
                            <span>Page Visible Publicly (when published)</span>
                        </label>

                        {previewOpen ? (
                            <div className="bg-slate-950 border border-emerald-500/30 rounded-xl p-5 space-y-3">
                                <h4 className="text-lg font-bold text-white">{selected.title}</h4>
                                <div className="prose prose-invert max-w-none text-sm" dangerouslySetInnerHTML={{ __html: selected.contentHtml || '<p>No content yet.</p>' }} />
                            </div>
                        ) : (
                            <div>
                                <label className="block text-xs text-slate-400 mb-1.5">Page Rich Content</label>
                                <RichTextEditor
                                    key={selected._id || 'new-page'}
                                    initialHtml={selected.contentHtml}
                                    placeholder="Write or format page content..."
                                    onChange={({ html }) => setSelected((p) => (p ? { ...p, contentHtml: html } : p))}
                                />
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
