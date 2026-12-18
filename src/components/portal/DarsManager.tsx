'use client';

import { useEffect, useMemo, useState } from 'react';
import { Building2, CheckCircle, Edit3, Loader2, MapPin, Phone, Plus, Search, Trash2, Upload } from 'lucide-react';
import { uploadMediaFile } from '@/lib/upload-client';

interface DarsRecord {
    _id: string;
    serialNumber?: number | null;
    name: string;
    place?: string;
    district?: string;
    usthadName?: string;
    phoneNumber?: string;
    image?: string;
    description?: string;
    coordinatorId?: { _id: string; name: string; username: string } | string | null;
    isActive: boolean;
}

interface UserOption {
    _id: string;
    name: string;
    username: string;
    role: string;
}

export default function DarsManager({
    mode = 'admin',
    ownDarsId = '',
}: {
    mode?: 'admin' | 'coordinator';
    ownDarsId?: string;
}) {
    const [darsList, setDarsList] = useState<DarsRecord[]>([]);
    const [coordinators, setCoordinators] = useState<UserOption[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const [form, setForm] = useState({
        serialNumber: '',
        name: '',
        place: '',
        district: '',
        usthadName: '',
        phoneNumber: '',
        image: '',
        description: '',
        coordinatorId: '',
        isActive: true,
    });

    const loadData = async () => {
        try {
            const requests: Promise<Response>[] = [fetch('/api/dars?all=true')];
            if (mode === 'admin') {
                requests.push(fetch('/api/users?role=coordinator'));
            }
            const responses = await Promise.all(requests);
            const darsJson = await responses[0].json();
            if (darsJson.success && Array.isArray(darsJson.data)) {
                const list: DarsRecord[] = darsJson.data;
                setDarsList(list);
                if (mode === 'coordinator') {
                    const mine = list.find((d) => d._id === ownDarsId) || list[0];
                    if (mine && !editingId) {
                        setEditingId(mine._id);
                        setForm({
                            serialNumber: typeof mine.serialNumber === 'number' ? String(mine.serialNumber) : '',
                            name: mine.name || '',
                            place: mine.place || '',
                            district: mine.district || '',
                            usthadName: mine.usthadName || '',
                            phoneNumber: mine.phoneNumber || '',
                            image: mine.image || '',
                            description: mine.description || '',
                            coordinatorId: '',
                            isActive: mine.isActive,
                        });
                    }
                }
            }
            if (responses[1]) {
                const userJson = await responses[1].json();
                if (userJson.success && Array.isArray(userJson.data)) {
                    setCoordinators(userJson.data);
                }
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [mode, ownDarsId]);

    const resetForm = () => {
        setEditingId(null);
        setForm({
            serialNumber: '',
            name: '',
            place: '',
            district: '',
            usthadName: '',
            phoneNumber: '',
            image: '',
            description: '',
            coordinatorId: '',
            isActive: true,
        });
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const url = await uploadMediaFile(file);
            setForm((prev) => ({ ...prev, image: url }));
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Image upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const url = editingId ? `/api/dars/${editingId}` : '/api/dars';
            const method = editingId ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const json = await res.json();
            if (!res.ok || !json.success) {
                throw new Error(json.error || 'Failed to save Dars');
            }
            if (mode === 'admin') resetForm();
            await loadData();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Save failed');
        } finally {
            setSaving(false);
        }
    };

    const startEdit = (item: DarsRecord) => {
        const coordId =
            item.coordinatorId && typeof item.coordinatorId === 'object'
                ? item.coordinatorId._id
                : item.coordinatorId || '';
        setEditingId(item._id);
        setForm({
            serialNumber: typeof item.serialNumber === 'number' ? String(item.serialNumber) : '',
            name: item.name || '',
            place: item.place || '',
            district: item.district || '',
            usthadName: item.usthadName || '',
            phoneNumber: item.phoneNumber || '',
            image: item.image || '',
            description: item.description || '',
            coordinatorId: String(coordId),
            isActive: Boolean(item.isActive),
        });
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this Dars center?')) return;
        try {
            const res = await fetch(`/api/dars/${id}`, { method: 'DELETE' });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Delete failed');
            await loadData();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Delete failed');
        }
    };

    const filteredDarsList = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        const qDigits = q.replace(/\D/g, '');
        if (!q) return darsList;
        return darsList.filter((d) => {
            const serialStr = typeof d.serialNumber === 'number' ? String(d.serialNumber) : '';
            const phoneDigits = (d.phoneNumber || '').replace(/\D/g, '');
            return (
                serialStr === q ||
                d.name.toLowerCase().includes(q) ||
                (d.usthadName || '').toLowerCase().includes(q) ||
                (d.phoneNumber || '').toLowerCase().includes(q) ||
                (qDigits.length >= 2 && phoneDigits.includes(qDigits)) ||
                (d.place || '').toLowerCase().includes(q)
            );
        });
    }, [darsList, searchQuery]);

    if (loading) {
        return (
            <div className="text-center py-12 text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Loading Dars centers...</span>
            </div>
        );
    }

    return (
        <div className={`grid ${mode === 'admin' ? 'lg:grid-cols-3' : 'max-w-2xl mx-auto'} gap-8`}>
            <div className={mode === 'admin' ? 'lg:col-span-1' : ''}>
                <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 sticky top-24">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                            <Plus className="w-5 h-5 text-emerald-500" />
                            <span>
                                {mode === 'coordinator'
                                    ? 'My Dars Profile'
                                    : editingId
                                    ? 'Edit Dars'
                                    : 'Add New Dars'}
                            </span>
                        </h2>
                        {mode === 'admin' && editingId && (
                            <button
                                type="button"
                                onClick={resetForm}
                                className="text-xs text-slate-400 hover:text-white"
                            >
                                Cancel
                            </button>
                        )}
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {mode === 'admin' && (
                            <div className="grid grid-cols-3 gap-3">
                                <div className="col-span-1">
                                    <label className="block text-xs font-medium text-slate-500 mb-1">Serial No.</label>
                                    <input
                                        type="number"
                                        min={1}
                                        value={form.serialNumber}
                                        onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                                        placeholder="1-41"
                                    />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-xs font-medium text-slate-500 mb-1">Dars Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                                        placeholder="e.g. കൊടിഞ്ഞി ദർസ്"
                                    />
                                </div>
                            </div>
                        )}
                        {mode === 'coordinator' && (
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Dars Name</label>
                                <input
                                    type="text"
                                    required
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                                    placeholder="e.g. കൊടിഞ്ഞി ദർസ്"
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">
                                Dars Image
                            </label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="url"
                                    value={form.image}
                                    onChange={(e) => setForm({ ...form, image: e.target.value })}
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
                                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                                </label>
                            </div>
                            {form.image && (
                                <div className="mt-2 h-24 rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
                                    <img src={form.image} alt="Dars preview" className="w-full h-full object-cover" />
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">
                                    Usthad Name
                                </label>
                                <input
                                    type="text"
                                    value={form.usthadName}
                                    onChange={(e) => setForm({ ...form, usthadName: e.target.value })}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                                    placeholder="Usthad name"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">
                                    Contact Number
                                </label>
                                <input
                                    type="text"
                                    value={form.phoneNumber}
                                    onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                                    placeholder="+91 9876543210"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Place</label>
                                <input
                                    type="text"
                                    value={form.place}
                                    onChange={(e) => setForm({ ...form, place: e.target.value })}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">District</label>
                                <input
                                    type="text"
                                    value={form.district}
                                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Description</label>
                            <textarea
                                rows={3}
                                value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                            />
                        </div>

                        {mode === 'admin' && (
                            <>
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 mb-1">
                                        Assign Coordinator (Optional)
                                    </label>
                                    <select
                                        value={form.coordinatorId}
                                        onChange={(e) => setForm({ ...form, coordinatorId: e.target.value })}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                                    >
                                        <option value="">Unassigned</option>
                                        {coordinators.map((c) => (
                                            <option key={c._id} value={c._id}>
                                                {c.name} (@{c.username})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={form.isActive}
                                        onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                                        className="rounded border-slate-700"
                                    />
                                    <span>Active on Public Dars Directory</span>
                                </label>
                            </>
                        )}
                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors disabled:opacity-50"
                        >
                            {saving ? 'Saving...' : editingId ? 'Update Dars' : 'Create Dars'}
                        </button>
                    </form>
                </div>
            </div>

            {mode === 'admin' && (
                <div className="lg:col-span-2">
                    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                                <Building2 className="w-5 h-5 text-emerald-500" />
                                <span>Registered Dars Centers ({filteredDarsList.length}/{darsList.length})</span>
                            </h2>
                            <div className="relative w-full sm:w-64">
                                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search no, name, usthad, phone..."
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                                />
                            </div>
                        </div>
                        {filteredDarsList.length === 0 ? (
                            <p className="text-center py-10 text-slate-500 text-sm">
                                {darsList.length === 0 ? 'No Dars centers registered yet.' : 'No matching Dars records found.'}
                            </p>
                        ) : (
                            <div className="grid sm:grid-cols-2 gap-4">
                                {filteredDarsList.map((d) => (
                                    <div
                                        key={d._id}
                                        className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between"
                                    >
                                        <div>
                                            {d.image && (
                                                <div className="h-32 bg-slate-900 overflow-hidden">
                                                    <img
                                                        src={d.image}
                                                        alt={d.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                            )}
                                            <div className="p-4">
                                                <div className="flex items-start justify-between gap-2 mb-2">
                                                    <div className="flex items-start gap-2 min-w-0">
                                                        {typeof d.serialNumber === 'number' && (
                                                            <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
                                                                #{d.serialNumber}
                                                            </span>
                                                        )}
                                                        <h3 className="font-semibold text-white text-sm">{d.name}</h3>
                                                    </div>
                                                    <span
                                                        className={`px-2 py-0.5 rounded-full text-[10px] border shrink-0 ${
                                                            d.isActive
                                                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                                                : 'bg-slate-800 text-slate-400 border-slate-700'
                                                        }`}
                                                    >
                                                        {d.isActive ? 'Active' : 'Inactive'}
                                                    </span>
                                                </div>
                                                {d.usthadName && (
                                                    <p className="text-xs text-slate-300 mb-1">
                                                        Usthad: {d.usthadName}
                                                    </p>
                                                )}
                                                {d.phoneNumber && (
                                                    <p className="text-xs text-emerald-400 flex items-center gap-1 mb-1">
                                                        <Phone className="w-3 h-3" />
                                                        <span>{d.phoneNumber}</span>
                                                    </p>
                                                )}
                                                {(d.place || d.district) && (
                                                    <p className="text-xs text-slate-400 flex items-center gap-1 mb-1">
                                                        <MapPin className="w-3 h-3" />
                                                        <span>{[d.place, d.district].filter(Boolean).join(', ')}</span>
                                                    </p>
                                                )}
                                                {d.coordinatorId && typeof d.coordinatorId === 'object' && (
                                                    <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                                                        <CheckCircle className="w-3 h-3 text-emerald-500" />
                                                        Coordinator: {d.coordinatorId.name}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-slate-800">
                                            <button
                                                type="button"
                                                onClick={() => startEdit(d)}
                                                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-emerald-400"
                                            >
                                                <Edit3 className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(d._id)}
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
            )}
        </div>
    );
}
