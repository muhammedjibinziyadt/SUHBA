'use client';

import { useEffect, useState } from 'react';
import { Loader2, Plus, Settings, Trash2, Upload } from 'lucide-react';
import { uploadMediaFile } from '@/lib/upload-client';

interface BoardMember {
    name: string;
    role: string;
    darsName: string;
    photo: string;
    bio: string;
}

export default function MagazineSettingsManager() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingLogo, setUploadingLogo] = useState(false);
    const [msg, setMsg] = useState('');

    const [form, setForm] = useState({
        magazineName: '',
        organizationName: '',
        magazineLogo: '/logo.png',
        introduction: '',
        aboutContent: '',
        newsletterEnabled: true,
        editorialBoardMembers: [] as BoardMember[],
    });

    useEffect(() => {
        fetch('/api/magazine-settings')
            .then((r) => r.json())
            .then((json) => {
                if (json.success && json.data) {
                    setForm({
                        magazineName: json.data.magazineName || '',
                        organizationName: json.data.organizationName || '',
                        magazineLogo: json.data.magazineLogo || '/logo.png',
                        introduction: json.data.introduction || '',
                        aboutContent: json.data.aboutContent || '',
                        newsletterEnabled: json.data.newsletterEnabled !== false,
                        editorialBoardMembers: Array.isArray(json.data.editorialBoardMembers)
                            ? json.data.editorialBoardMembers
                            : [],
                    });
                }
            })
            .finally(() => setLoading(false));
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMsg('');
        try {
            const res = await fetch('/api/magazine-settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Failed');
            setMsg('Magazine settings saved!');
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Save failed');
        } finally {
            setSaving(false);
        }
    };

    const addMember = () => {
        setForm((prev) => ({
            ...prev,
            editorialBoardMembers: [
                ...prev.editorialBoardMembers,
                { name: '', role: 'Editor', darsName: '', photo: '', bio: '' },
            ],
        }));
    };

    const updateMember = (idx: number, patch: Partial<BoardMember>) => {
        setForm((prev) => ({
            ...prev,
            editorialBoardMembers: prev.editorialBoardMembers.map((m, i) =>
                i === idx ? { ...m, ...patch } : m
            ),
        }));
    };

    const removeMember = (idx: number) => {
        setForm((prev) => ({
            ...prev,
            editorialBoardMembers: prev.editorialBoardMembers.filter((_, i) => i !== idx),
        }));
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingLogo(true);
        try {
            const url = await uploadMediaFile(file, { category: 'logo' });
            setForm((p) => ({ ...p, magazineLogo: url }));
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Upload failed');
        } finally {
            setUploadingLogo(false);
        }
    };

    if (loading) {
        return (
            <div className="py-12 text-center text-slate-500 flex justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Loading settings...</span>
            </div>
        );
    }

    return (
        <form onSubmit={handleSave} className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-6 max-w-4xl">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-emerald-500" />
                <span>Magazine Branding, About & Editorial Board</span>
            </h2>

            {msg && (
                <div className="px-4 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
                    {msg}
                </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs text-slate-500 mb-1">Magazine Name</label>
                    <input
                        type="text"
                        value={form.magazineName}
                        onChange={(e) => setForm({ ...form, magazineName: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white"
                    />
                </div>
                <div>
                    <label className="block text-xs text-slate-500 mb-1">Organization Name</label>
                    <input
                        type="text"
                        value={form.organizationName}
                        onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white"
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs text-slate-500 mb-1">Magazine Logo</label>
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        value={form.magazineLogo}
                        onChange={(e) => setForm({ ...form, magazineLogo: e.target.value })}
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white"
                    />
                    <label className="cursor-pointer px-3 py-2 rounded-lg bg-slate-800 text-xs text-white">
                        {uploadingLogo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                    </label>
                </div>
            </div>

            <div>
                <label className="block text-xs text-slate-500 mb-1">Homepage Introduction</label>
                <textarea
                    rows={2}
                    value={form.introduction}
                    onChange={(e) => setForm({ ...form, introduction: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white"
                />
            </div>

            <div>
                <label className="block text-xs text-slate-500 mb-1">About Magazine Page Content</label>
                <textarea
                    rows={4}
                    value={form.aboutContent}
                    onChange={(e) => setForm({ ...form, aboutContent: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white"
                />
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                    type="checkbox"
                    checked={form.newsletterEnabled}
                    onChange={(e) => setForm({ ...form, newsletterEnabled: e.target.checked })}
                />
                <span>Show Newsletter Subscription Box on Magazine Homepage</span>
            </label>

            {/* Editorial Board Members */}
            <div className="pt-4 border-t border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">Editorial Board Members</h3>
                    <button
                        type="button"
                        onClick={addMember}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-white"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Member</span>
                    </button>
                </div>

                {form.editorialBoardMembers.map((m, idx) => (
                    <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5">
                        <div className="grid sm:grid-cols-3 gap-2">
                            <input
                                type="text"
                                placeholder="Name"
                                value={m.name}
                                onChange={(e) => updateMember(idx, { name: e.target.value })}
                                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                            />
                            <input
                                type="text"
                                placeholder="Role (e.g. Chief Editor)"
                                value={m.role}
                                onChange={(e) => updateMember(idx, { role: e.target.value })}
                                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                            />
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Dars Name"
                                    value={m.darsName}
                                    onChange={(e) => updateMember(idx, { darsName: e.target.value })}
                                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                />
                                <button
                                    type="button"
                                    onClick={() => removeMember(idx)}
                                    className="p-1.5 text-slate-400 hover:text-red-400"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        <input
                            type="text"
                            placeholder="Short bio (Optional)"
                            value={m.bio}
                            onChange={(e) => updateMember(idx, { bio: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                        />
                    </div>
                ))}
            </div>

            <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
            >
                {saving ? 'Saving...' : 'Save Magazine Settings'}
            </button>
        </form>
    );
}
