'use client';

import { useEffect, useState } from 'react';
import { Copy, FileText, Image as ImageIcon, Loader2, Search, Trash2, Upload } from 'lucide-react';
import { uploadMediaFile } from '@/lib/upload-client';

interface MediaAssetItem {
    _id: string;
    url: string;
    filename: string;
    resourceType: 'image' | 'raw';
    mimeType: string;
    bytes: number;
    category: string;
    uploadedByName: string;
    usedInIssues: Array<{ _id: string; title: string; status: string }>;
    usedInArticles: Array<{ _id: string; title: string; status: string }>;
    createdAt: string;
}

export default function MediaLibraryManager() {
    const [assets, setAssets] = useState<MediaAssetItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [uploadCategory, setUploadCategory] = useState<'cover' | 'article' | 'author' | 'logo' | 'document' | 'general'>('general');
    const [query, setQuery] = useState('');

    const loadAssets = async () => {
        try {
            const params = new URLSearchParams();
            if (categoryFilter !== 'all') params.set('category', categoryFilter);
            if (query.trim()) params.set('q', query.trim());
            const res = await fetch(`/api/media?${params.toString()}`);
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) setAssets(json.data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAssets();
    }, [categoryFilter]);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            await uploadMediaFile(file, { category: uploadCategory, allowDocument: true });
            await loadAssets();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (asset: MediaAssetItem) => {
        const res = await fetch(`/api/media/${asset._id}`, { method: 'DELETE' });
        const json = await res.json();
        if (res.status === 409) {
            const okForce = confirm(`${json.error}\n\nDo you want to force-delete anyway?`);
            if (!okForce) return;
            const forceRes = await fetch(`/api/media/${asset._id}?force=true`, { method: 'DELETE' });
            const forceJson = await forceRes.json();
            if (!forceRes.ok || !forceJson.success) {
                alert(forceJson.error || 'Force delete denied');
                return;
            }
        } else if (!res.ok || !json.success) {
            alert(json.error || 'Delete failed');
            return;
        }
        await loadAssets();
    };

    const copyUrl = async (url: string) => {
        await navigator.clipboard?.writeText(url);
        alert('URL copied!');
    };

    return (
        <div className="space-y-6">
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                    <div className="relative">
                        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && loadAssets()}
                            placeholder="Search filename..."
                            className="pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                        />
                    </div>
                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                    >
                        <option value="all">All Categories</option>
                        <option value="cover">Covers</option>
                        <option value="article">Article Images</option>
                        <option value="author">Author Photos</option>
                        <option value="logo">Logos</option>
                        <option value="document">DOCX / PDF Documents</option>
                        <option value="general">General</option>
                    </select>
                    <button
                        type="button"
                        onClick={loadAssets}
                        className="px-3 py-2 rounded-lg bg-slate-800 text-xs text-white"
                    >
                        Filter
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <select
                        value={uploadCategory}
                        onChange={(e) =>
                            setUploadCategory(
                                e.target.value as 'cover' | 'article' | 'author' | 'logo' | 'document' | 'general'
                            )
                        }
                        className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                    >
                        <option value="general">General</option>
                        <option value="cover">Cover</option>
                        <option value="article">Article Image</option>
                        <option value="author">Author Photo</option>
                        <option value="logo">Logo</option>
                        <option value="document">Document (PDF/DOCX)</option>
                    </select>
                    <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold">
                        {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                        <span>Upload Asset</span>
                        <input
                            type="file"
                            accept="image/*,.pdf,.doc,.docx"
                            onChange={handleUpload}
                            className="hidden"
                        />
                    </label>
                </div>
            </div>

            {loading ? (
                <div className="py-12 text-center text-slate-500 flex justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Loading media library...</span>
                </div>
            ) : assets.length === 0 ? (
                <div className="bg-slate-900 rounded-2xl p-12 border border-slate-800 text-center text-slate-500 text-sm">
                    No uploaded media assets tracked yet. Any images or PDF/DOCX uploaded via portals appear here.
                </div>
            ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {assets.map((asset) => {
                        const usageCount =
                            (asset.usedInIssues?.length || 0) + (asset.usedInArticles?.length || 0);
                        return (
                            <div
                                key={asset._id}
                                className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between"
                            >
                                <div>
                                    <div className="h-36 bg-slate-950 flex items-center justify-center overflow-hidden">
                                        {asset.resourceType === 'image' ? (
                                            <img
                                                src={asset.url}
                                                alt={asset.filename}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <FileText className="w-10 h-10 text-emerald-500/70" />
                                        )}
                                    </div>
                                    <div className="p-3.5 space-y-1">
                                        <p className="text-xs font-semibold text-white truncate">
                                            {asset.filename || 'Asset'}
                                        </p>
                                        <p className="text-[11px] text-slate-400">
                                            {asset.category} • {Math.round((asset.bytes || 0) / 1024)} KB
                                        </p>
                                        <p className="text-[11px] text-emerald-400 flex items-center gap-1">
                                            <ImageIcon className="w-3 h-3" />
                                            <span>Used in {usageCount} items</span>
                                        </p>
                                    </div>
                                </div>
                                <div className="px-3.5 pb-3 pt-2 border-t border-slate-800 flex items-center justify-between">
                                    <button
                                        type="button"
                                        onClick={() => copyUrl(asset.url)}
                                        className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-emerald-400"
                                    >
                                        <Copy className="w-3.5 h-3.5" />
                                        <span>Copy URL</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(asset)}
                                        className="p-1.5 text-slate-400 hover:text-red-400"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
