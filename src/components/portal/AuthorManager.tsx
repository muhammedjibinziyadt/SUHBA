'use client';

import { useEffect, useState } from 'react';
import { Edit3, Loader2, Plus, Trash2, Upload, Users } from 'lucide-react';
import { uploadMediaFile } from '@/lib/upload-client';

interface AuthorRecord {
    _id: string;
    name: string;
    slug: string;
    bio: string;
    photo: string;
    designation: string;
    darsId?: { _id: string; name: string } | null;
    isFeatured: boolean;
}

interface DarsOption {
    _id: string;
    name: string;
}

export default function AuthorManager() {
    const [authors, setAuthors] = useState<AuthorRecord[]>([]);
    const [darsList, setDarsList] = useState<DarsOption[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    const [form, setForm] = useState({
        name: '',
        designation: '',
        darsId: '',
        photo: '',
        bio: '',
        isFeatured: false,
    });

    const loadData = async () => {
        try {
            const [auRes, dRes] = await Promise.all([
                fetch('/api/authors?all=true'),
                fetch('/api/dars?all=true'),
            ]);
            const auJson = await auRes.json();
            const dJson = await dRes.json();
            if (auJson.success) setAuthors(auJson.data || []);
            if (dJson.success) setDarsList(dJson.data || []);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        Promise.all([fetch('/api/authors?all=true'), fetch('/api/dars?all=true')])
            .then(async ([auRes, dRes]) => {
                const auJson = await auRes.json();
                const dJson = await dRes.json();
                if (!active) return;
                if (auJson.success) setAuthors(auJson.data || []);
                if (dJson.success) setDarsList(dJson.data || []);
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
        setForm({ name: '', designation: '', darsId: '', photo: '', bio: '', isFeatured: false });
    };

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const url = await uploadMediaFile(file, { category: 'author' });
            setForm((p) => ({ ...p, photo: url }));
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const url = editingId ? `/api/authors/${editingId}` : '/api/authors';
            const method = editingId ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Failed');
            resetForm();
            await loadData();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed');
        } finally {
            setSaving(false);
        }
    };

    const startEdit = (au: AuthorRecord) => {
        setEditingId(au._id);
        setForm({
            name: au.name || '',
            designation: au.designation || '',
            darsId: au.darsId?._id || '',
            photo: au.photo || '',
            bio: au.bio || '',
            isFeatured: Boolean(au.isFeatured),
        });
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Remove author profile?')) return;
        await fetch(`/api/authors/${id}`, { method: 'DELETE' });
        await loadData();
    };

    if (loading) {
        return (
            <div className="py-12 text-center text-slate-500 flex justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Loading authors...</span>
            </div>
        );
    }

    return (
        <div className="grid lg:grid-cols-3 gap-8">
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 h-fit">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Plus className="w-5 h-5 text-emerald-500" />
                        <span>{editingId ? 'Edit Author Profile' : 'Add Author Profile'}</span>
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
                <form onSubmit={handleSubmit} className="space-y-3.5">
                    <input
                        type="text"
                        required
                        placeholder="Author Name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white"
                    />
                    <input
                        type="text"
                        placeholder="Designation / Title"
                        value={form.designation}
                        onChange={(e) => setForm({ ...form, designation: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white"
                    />
                    <select
                        value={form.darsId}
                        onChange={(e) => setForm({ ...form, darsId: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                    >
                        <option value="">Select Dars (Optional)</option>
                        {darsList.map((d) => (
                            <option key={d._id} value={d._id}>
                                {d.name}
                            </option>
                        ))}
                    </select>
                    <div className="flex items-center gap-2">
                        <input
                            type="url"
                            placeholder="Photo URL"
                            value={form.photo}
                            onChange={(e) => setForm({ ...form, photo: e.target.value })}
                            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                        />
                        <label className="cursor-pointer px-3 py-2 rounded-lg bg-slate-800 text-xs text-white shrink-0">
                            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                        </label>
                    </div>
                    <textarea
                        rows={3}
                        placeholder="Short bio..."
                        value={form.bio}
                        onChange={(e) => setForm({ ...form, bio: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white"
                    />
                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={form.isFeatured}
                            onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                        />
                        <span>Featured Author</span>
                    </label>
                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
                    >
                        {saving ? 'Saving...' : editingId ? 'Update Author' : 'Create Author'}
                    </button>
                </form>
            </div>

            <div className="lg:col-span-2 bg-slate-900 rounded-2xl p-6 border border-slate-800">
                <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
                    <Users className="w-5 h-5 text-emerald-500" />
                    <span>Authors ({authors.length})</span>
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                    {authors.map((au) => (
                        <div
                            key={au._id}
                            className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-3"
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                {au.photo ? (
                                    <img src={au.photo} alt={au.name} className="w-11 h-11 rounded-xl object-cover shrink-0" />
                                ) : (
                                    <div className="w-11 h-11 rounded-xl bg-slate-800 flex items-center justify-center shrink-0">
                                        <Users className="w-5 h-5 text-slate-500" />
                                    </div>
                                )}
                                <div className="min-w-0">
                                    <p className="font-semibold text-white text-sm truncate">{au.name}</p>
                                    <p className="text-xs text-slate-400 truncate">
                                        {au.darsId?.name || au.designation || 'Contributor'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => startEdit(au)}
                                    className="p-1.5 text-slate-400 hover:text-emerald-400 cursor-pointer"
                                    title="Edit Author"
                                >
                                    <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(au._id)}
                                    className="p-1.5 text-slate-400 hover:text-red-400 cursor-pointer"
                                    title="Delete Author"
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
