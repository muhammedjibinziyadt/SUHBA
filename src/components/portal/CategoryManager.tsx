'use client';

import { useEffect, useState } from 'react';
import { FolderOpen, Loader2, Plus, Trash2 } from 'lucide-react';

interface CategoryRecord {
    _id: string;
    name: string;
    nameMl: string;
    nameAr: string;
    slug: string;
    description: string;
    order: number;
    isActive: boolean;
}

export default function CategoryManager() {
    const [items, setItems] = useState<CategoryRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({ name: '', nameMl: '', nameAr: '', description: '', order: 0 });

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
        loadData();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await fetch('/api/categories', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Failed');
            setForm({ name: '', nameMl: '', nameAr: '', description: '', order: items.length + 1 });
            await loadData();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to create category');
        } finally {
            setSaving(false);
        }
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
        if (!confirm('Delete this category?')) return;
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
                <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
                    <Plus className="w-5 h-5 text-emerald-500" />
                    <span>Add Category</span>
                </h2>
                <form onSubmit={handleCreate} className="space-y-3.5">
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
                        placeholder="Description"
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white"
                    />
                    <input
                        type="number"
                        placeholder="Sort order"
                        value={form.order}
                        onChange={(e) => setForm({ ...form, order: parseInt(e.target.value, 10) || 0 })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white"
                    />
                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
                    >
                        {saving ? 'Adding...' : 'Add Category'}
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
                            <div>
                                <p className="font-semibold text-white text-sm">
                                    {cat.nameMl || cat.name}{' '}
                                    <span className="text-xs text-slate-400">({cat.name})</span>
                                </p>
                                <p className="text-xs text-slate-500">Order: {cat.order} • Slug: {cat.slug}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => updateOrder(cat, -1)}
                                    className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-xs"
                                >
                                    ↑
                                </button>
                                <button
                                    type="button"
                                    onClick={() => updateOrder(cat, 1)}
                                    className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-xs"
                                >
                                    ↓
                                </button>
                                <button
                                    type="button"
                                    onClick={() => toggleActive(cat)}
                                    className={`px-2.5 py-1 rounded text-xs ${
                                        cat.isActive
                                            ? 'bg-emerald-500/10 text-emerald-400'
                                            : 'bg-slate-800 text-slate-400'
                                    }`}
                                >
                                    {cat.isActive ? 'Active' : 'Hidden'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(cat._id)}
                                    className="p-1.5 text-slate-400 hover:text-red-400"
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
