'use client';

import { useEffect, useState } from 'react';
import { Edit3, FolderOpen, Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { uploadMediaFile } from '@/lib/upload-client';

interface CategoryRecord {
    _id: string;
    name: string;
    nameMl: string;
    nameAr: string;
    slug: string;
    description: string;
    thumbnail?: string;
    icon?: string;
    order: number;
    isActive: boolean;
}

const ICON_OPTIONS = [
    'BookOpen',
    'Feather',
    'Sparkles',
    'History',
    'Languages',
    'Users',
    'Compass',
    'Star',
    'FileText',
];

export default function CategoryManager() {
    const [items, setItems] = useState<CategoryRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingThumb, setUploadingThumb] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [msg, setMsg] = useState<string | null>(null);

    const [form, setForm] = useState({
        name: '',
        nameMl: '',
        nameAr: '',
        description: '',
        thumbnail: '',
        icon: 'BookOpen',
        order: 0,
        isActive: true,
    });

    const loadData = async () => {
        try {
            const res = await fetch('/api/categories?all=true');
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) setItems(json.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        fetch('/api/categories?all=true')
            .then((r) => r.json())
            .then((json) => {
                if (active && json.success && Array.isArray(json.data)) setItems(json.data);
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
        setForm({
            name: '',
            nameMl: '',
            nameAr: '',
            description: '',
            thumbnail: '',
            icon: 'BookOpen',
            order: items.length + 1,
            isActive: true,
        });
    };

    const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingThumb(true);
        try {
            const url = await uploadMediaFile(file, { category: 'general' });
            setForm((p) => ({ ...p, thumbnail: url }));
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Upload failed');
        } finally {
            setUploadingThumb(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMsg(null);
        try {
            const url = editingId ? `/api/categories/${editingId}` : '/api/categories';
            const method = editingId ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Failed');
            setMsg(editingId ? 'Category updated.' : 'Category created.');
            resetForm();
            await loadData();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to save category');
        } finally {
            setSaving(false);
        }
    };

    const startEdit = (cat: CategoryRecord) => {
        setEditingId(cat._id);
        setMsg(null);
        setForm({
            name: cat.name || '',
            nameMl: cat.nameMl || '',
            nameAr: cat.nameAr || '',
            description: cat.description || '',
            thumbnail: cat.thumbnail || '',
            icon: cat.icon || 'BookOpen',
            order: cat.order || 0,
            isActive: Boolean(cat.isActive),
        });
    };

    const toggleActive = async (item: CategoryRecord) => {
        await fetch(`/api/categories/${item._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isActive: !item.isActive }),
        });
        await loadData();
    };

    const updateOrder = async (item: CategoryRecord, delta: number) => {
        await fetch(`/api/categories/${item._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ order: Math.max(0, (item.order || 0) + delta) }),
        });
        await loadData();
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this category? Assigned articles will safely keep their remaining categories or revert to General.')) {
            return;
        }
        const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
        if (res.ok) await loadData();
    };

    if (loading) {
        return (
            <div className="py-12 text-center text-slate-500 flex justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Loading categories...</span>
            </div>
        );
    }

    return (
        <div className="grid lg:grid-cols-3 gap-8">
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 h-fit">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Plus className="w-5 h-5 text-emerald-500" />
                        <span>{editingId ? 'Edit Category' : 'Add Category'}</span>
                    </h2>
                    {editingId && (
                        <button
                            type="button"
                            onClick={resetForm}
                            className="text-xs text-slate-400 hover:text-white"
                        >
                            Cancel
                        </button>
                    )}
                </div>

                {msg && (
                    <div className="mb-4 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
                        {msg}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-3.5">
                    <input
                        type="text"
                        required
                        placeholder="Malayalam Name (e.g. മതവിജ്ഞാനം)"
                        value={form.nameMl}
                        onChange={(e) => setForm({ ...form, nameMl: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white"
                    />
                    <input
                        type="text"
                        required
                        placeholder="English Name (e.g. Religious Knowledge)"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white"
                    />
                    <input
                        type="text"
                        dir="rtl"
                        placeholder="Arabic Name (Optional)"
                        value={form.nameAr}
                        onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white"
                    />
                    <textarea
                        rows={2}
                        placeholder="Category Description"
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white"
                    />
                    <div>
                        <label className="block text-[11px] text-slate-500 mb-1">Category Thumbnail (Optional)</label>
                        <div className="flex items-center gap-2">
                            <input
                                type="url"
                                placeholder="https://..."
                                value={form.thumbnail}
                                onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                                className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                            />
                            <label className="cursor-pointer px-3 py-2 rounded-lg bg-slate-800 text-xs text-white shrink-0">
                                {uploadingThumb ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                                <input type="file" accept="image/*" onChange={handleThumbUpload} className="hidden" />
                            </label>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-[11px] text-slate-500 mb-1">Icon Name</label>
                            <select
                                value={form.icon}
                                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                            >
                                {ICON_OPTIONS.map((ic) => (
                                    <option key={ic} value={ic}>
                                        {ic}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[11px] text-slate-500 mb-1">Sort Order</label>
                            <input
                                type="number"
                                placeholder="Order"
                                value={form.order}
                                onChange={(e) => setForm({ ...form, order: parseInt(e.target.value, 10) || 0 })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                            />
                        </div>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={form.isActive}
                            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                        />
                        <span>Active on public magazine</span>
                    </label>
                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
                    >
                        {saving ? 'Saving...' : editingId ? 'Update Category' : 'Add Category'}
                    </button>
                </form>
            </div>

            <div className="lg:col-span-2 bg-slate-900 rounded-2xl p-6 border border-slate-800">
                <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
                    <FolderOpen className="w-5 h-5 text-emerald-500" />
                    <span>Categories ({items.length})</span>
                </h2>
                <div className="space-y-2.5">
                    {items.map((cat) => (
                        <div
                            key={cat._id}
                            className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                {cat.thumbnail ? (
                                    <img
                                        src={cat.thumbnail}
                                        alt={cat.nameMl || cat.name}
                                        className="w-10 h-10 rounded-lg object-cover shrink-0 border border-slate-800"
                                    />
                                ) : null}
                                <div className="min-w-0">
                                    <p className="font-semibold text-white text-sm truncate">
                                        {cat.nameMl || cat.name}{' '}
                                        <span className="text-xs text-slate-400">({cat.name})</span>
                                    </p>
                                    <p className="text-xs text-slate-500 truncate">
                                        Order: {cat.order} • Icon: {cat.icon || 'BookOpen'} • {cat.slug}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => updateOrder(cat, -1)}
                                    className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-xs cursor-pointer"
                                    title="Move up"
                                >
                                    ↑
                                </button>
                                <button
                                    type="button"
                                    onClick={() => updateOrder(cat, 1)}
                                    className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-xs cursor-pointer"
                                    title="Move down"
                                >
                                    ↓
                                </button>
                                <button
                                    type="button"
                                    onClick={() => toggleActive(cat)}
                                    className={`px-2.5 py-1 rounded text-xs cursor-pointer ${
                                        cat.isActive
                                            ? 'bg-emerald-500/10 text-emerald-400'
                                            : 'bg-slate-800 text-slate-400'
                                    }`}
                                >
                                    {cat.isActive ? 'Active' : 'Hidden'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => startEdit(cat)}
                                    className="p-1.5 text-slate-400 hover:text-emerald-400 cursor-pointer"
                                    title="Edit Category"
                                >
                                    <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(cat._id)}
                                    className="p-1.5 text-slate-400 hover:text-red-400 cursor-pointer"
                                    title="Delete Category"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
