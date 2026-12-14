'use client';

import { useEffect, useState } from 'react';
import { CheckCircle, Loader2, Plus, ShieldAlert, Trash2, UserPlus, Users } from 'lucide-react';

interface UserRecord {
    _id: string;
    name: string;
    username: string;
    email?: string;
    role: string;
    status: string;
    darsId?: { _id: string; name: string; place?: string } | string | null;
    createdAt: string;
}

interface DarsOption {
    _id: string;
    name: string;
}

export default function UserManager({
    mode = 'admin',
    filterRole,
}: {
    mode?: 'admin' | 'coordinator';
    filterRole?: string;
}) {
    const [users, setUsers] = useState<UserRecord[]>([]);
    const [darsList, setDarsList] = useState<DarsOption[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        name: '',
        username: '',
        email: '',
        password: '',
        role: mode === 'coordinator' ? 'student' : filterRole || 'student',
        darsId: '',
    });

    const loadData = async () => {
        try {
            const url = filterRole ? `/api/users?role=${encodeURIComponent(filterRole)}` : '/api/users';
            const reqs: Promise<Response>[] = [fetch(url)];
            if (mode === 'admin') reqs.push(fetch('/api/dars?all=true'));
            const resList = await Promise.all(reqs);
            const userJson = await resList[0].json();
            if (userJson.success && Array.isArray(userJson.data)) {
                setUsers(userJson.data);
            }
            if (resList[1]) {
                const darsJson = await resList[1].json();
                if (darsJson.success && Array.isArray(darsJson.data)) {
                    setDarsList(darsJson.data);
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
    }, [mode]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                role: mode === 'coordinator' ? 'student' : form.role,
            };
            const res = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const json = await res.json();
            if (!res.ok || !json.success) {
                throw new Error(json.error || 'Failed to create user');
            }
            setForm({
                name: '',
                username: '',
                email: '',
                password: '',
                role: 'student',
                darsId: '',
            });
            await loadData();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Creation failed');
        } finally {
            setSaving(false);
        }
    };

    const updateStatus = async (id: string, status: string) => {
        try {
            const res = await fetch(`/api/users/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status }),
            });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Update failed');
            await loadData();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Status update failed');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Remove this user account?')) return;
        try {
            const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Delete failed');
            await loadData();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Delete failed');
        }
    };

    if (loading) {
        return (
            <div className="text-center py-12 text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Loading accounts...</span>
            </div>
        );
    }

    return (
        <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
                <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 sticky top-24">
                    <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                        <UserPlus className="w-5 h-5 text-emerald-500" />
                        <span>{mode === 'coordinator' ? 'Add Student' : 'Create User Account'}</span>
                    </h2>

                    <form onSubmit={handleCreate} className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Full Name</label>
                            <input
                                type="text"
                                required
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Username</label>
                            <input
                                type="text"
                                required
                                value={form.username}
                                onChange={(e) => setForm({ ...form, username: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                                placeholder="lowercase handle"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Email (Optional)</label>
                            <input
                                type="email"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Password</label>
                            <input
                                type="password"
                                required
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                                placeholder="Min 6 characters"
                            />
                        </div>

                        {mode === 'admin' && (
                            <>
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 mb-1">Role</label>
                                    <select
                                        value={form.role}
                                        onChange={(e) => setForm({ ...form, role: e.target.value })}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                                    >
                                        <option value="student">Student</option>
                                        <option value="coordinator">Dars Coordinator</option>
                                        <option value="editor">Editor</option>
                                        <option value="chief_editor">Chief Editor</option>
                                        <option value="reader">Reader</option>
                                        <option value="admin">Super Admin</option>
                                    </select>
                                </div>
                                {(form.role === 'student' || form.role === 'coordinator') && (
                                    <div>
                                        <label className="block text-xs font-medium text-slate-500 mb-1">
                                            Assign Dars
                                        </label>
                                        <select
                                            value={form.darsId}
                                            onChange={(e) => setForm({ ...form, darsId: e.target.value })}
                                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                                        >
                                            <option value="">Select Dars</option>
                                            {darsList.map((d) => (
                                                <option key={d._id} value={d._id}>
                                                    {d.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </>
                        )}

                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                        >
                            <Plus className="w-4 h-4" />
                            <span>{saving ? 'Creating...' : 'Create Account'}</span>
                        </button>
                    </form>
                </div>
            </div>

            <div className="lg:col-span-2">
                <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                    <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                        <Users className="w-5 h-5 text-emerald-500" />
                        <span>
                            {mode === 'coordinator' ? `Dars Students (${users.length})` : `All Portal Users (${users.length})`}
                        </span>
                    </h2>

                    {users.length === 0 ? (
                        <p className="text-center py-10 text-slate-500 text-sm">No users found.</p>
                    ) : (
                        <div className="space-y-3">
                            {users.map((u) => {
                                const darsLabel =
                                    u.darsId && typeof u.darsId === 'object' ? u.darsId.name : '';
                                return (
                                    <div
                                        key={u._id}
                                        className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                    >
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                                <span className="font-semibold text-white text-sm">{u.name}</span>
                                                <span className="text-xs text-slate-500">@{u.username}</span>
                                                <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300 uppercase">
                                                    {u.role}
                                                </span>
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] border ${
                                                        u.status === 'active'
                                                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                                            : u.status === 'pending'
                                                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                                                    }`}
                                                >
                                                    {u.status}
                                                </span>
                                            </div>
                                            {darsLabel && (
                                                <p className="text-xs text-slate-400">Dars: {darsLabel}</p>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                            {u.status !== 'active' && (
                                                <button
                                                    type="button"
                                                    onClick={() => updateStatus(u._id, 'active')}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium"
                                                >
                                                    <CheckCircle className="w-3.5 h-3.5" />
                                                    <span>Approve</span>
                                                </button>
                                            )}
                                            {u.status === 'active' && (
                                                <button
                                                    type="button"
                                                    onClick={() => updateStatus(u._id, 'suspended')}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-amber-400 hover:border-amber-500/40 text-xs"
                                                >
                                                    <ShieldAlert className="w-3.5 h-3.5" />
                                                    <span>Suspend</span>
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(u._id)}
                                                className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400"
                                                title="Delete User"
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
            </div>
        </div>
    );
}
