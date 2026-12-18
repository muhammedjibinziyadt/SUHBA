'use client';

import { useEffect, useState } from 'react';
import {
    CheckCircle,
    Edit3,
    KeyRound,
    Loader2,
    LogOut,
    Plus,
    ShieldAlert,
    Trash2,
    UserPlus,
    Users,
} from 'lucide-react';
import {
    ALL_PERMISSIONS,
    DEFAULT_ROLE_PERMISSIONS,
    type PermissionKey,
    type UserRole,
} from '@/lib/jwt';

interface UserRecord {
    _id: string;
    name: string;
    username: string;
    email?: string;
    role: UserRole;
    permissions?: PermissionKey[];
    tokenVersion?: number;
    status: 'active' | 'suspended';
    lastLoginAt?: string;
    createdAt: string;
}

const ROLE_LABELS: Record<UserRole, string> = {
    admin: 'Super Admin',
    magazine_admin: 'Magazine Admin',
    chief_editor: 'Chief Editor',
    editor: 'Editor',
    media_manager: 'Media Manager',
    content_manager: 'Content Manager',
};

const PERMISSION_LABELS: Record<PermissionKey, string> = {
    articles: 'Articles',
    issues: 'Monthly Editions',
    publish: 'Final Publish',
    categories: 'Categories',
    authors: 'Authors',
    dars: 'Dars Directory',
    media: 'Media Library',
    site_content: 'Site Content & Banners',
    settings: 'SEO & Site Settings',
    users: 'Committee Users',
    audit: 'Activity Logs',
    analytics: 'Analytics',
};

export default function UserManager() {
    const [users, setUsers] = useState<UserRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [resetPasswordId, setResetPasswordId] = useState<string | null>(null);
    const [newPassword, setNewPassword] = useState('');
    const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

    const [form, setForm] = useState<{
        name: string;
        username: string;
        email: string;
        password: string;
        role: UserRole;
        permissions: PermissionKey[];
    }>({
        name: '',
        username: '',
        email: '',
        password: '',
        role: 'editor',
        permissions: DEFAULT_ROLE_PERMISSIONS.editor,
    });

    const loadData = async () => {
        try {
            const res = await fetch('/api/users');
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) {
                setUsers(json.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        fetch('/api/users')
            .then((r) => r.json())
            .then((json) => {
                if (active && json.success && Array.isArray(json.data)) {
                    setUsers(json.data);
                }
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
            username: '',
            email: '',
            password: '',
            role: 'editor',
            permissions: DEFAULT_ROLE_PERMISSIONS.editor,
        });
    };

    const handleRoleChange = (nextRole: UserRole) => {
        setForm((prev) => ({
            ...prev,
            role: nextRole,
            permissions: DEFAULT_ROLE_PERMISSIONS[nextRole],
        }));
    };

    const togglePermission = (perm: PermissionKey) => {
        if (form.role === 'admin') return;
        setForm((prev) => {
            const exists = prev.permissions.includes(perm);
            return {
                ...prev,
                permissions: exists
                    ? prev.permissions.filter((p) => p !== perm)
                    : [...prev.permissions, perm],
            };
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMsg(null);
        try {
            const url = editingId ? `/api/users/${editingId}` : '/api/users';
            const method = editingId ? 'PUT' : 'POST';
            const payload = editingId
                ? {
                      name: form.name,
                      email: form.email,
                      role: form.role,
                      permissions: form.permissions,
                      ...(form.password ? { password: form.password } : {}),
                  }
                : form;

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const json = await res.json();
            if (!res.ok || !json.success) {
                throw new Error(json.error || 'Failed to save committee account');
            }
            setMsg({
                type: 'ok',
                text: editingId ? 'Committee account updated.' : 'Committee account created.',
            });
            resetForm();
            await loadData();
        } catch (err) {
            setMsg({ type: 'err', text: err instanceof Error ? err.message : 'Save failed' });
        } finally {
            setSaving(false);
        }
    };

    const startEdit = (u: UserRecord) => {
        setEditingId(u._id);
        setForm({
            name: u.name,
            username: u.username,
            email: u.email || '',
            password: '',
            role: u.role,
            permissions:
                u.permissions && u.permissions.length > 0
                    ? u.permissions
                    : DEFAULT_ROLE_PERMISSIONS[u.role] || [],
        });
        setMsg(null);
    };

    const updateUser = async (id: string, patch: Record<string, unknown>, successText: string) => {
        setMsg(null);
        try {
            const res = await fetch(`/api/users/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(patch),
            });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Update failed');
            setMsg({ type: 'ok', text: successText });
            await loadData();
        } catch (err) {
            setMsg({ type: 'err', text: err instanceof Error ? err.message : 'Action failed' });
        }
    };

    const handleResetPassword = async (id: string) => {
        if (newPassword.length < 8) {
            setMsg({ type: 'err', text: 'New password must be at least 8 characters.' });
            return;
        }
        await updateUser(id, { password: newPassword }, 'Password reset and existing sessions revoked.');
        setResetPasswordId(null);
        setNewPassword('');
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Remove this committee account permanently?')) return;
        setMsg(null);
        try {
            const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Delete failed');
            setMsg({ type: 'ok', text: 'Committee account deleted.' });
            await loadData();
        } catch (err) {
            setMsg({ type: 'err', text: err instanceof Error ? err.message : 'Delete failed' });
        }
    };

    if (loading) {
        return (
            <div className="text-center py-12 text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Loading committee accounts...</span>
            </div>
        );
    }

    return (
        <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
                <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 sticky top-24">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                            <UserPlus className="w-5 h-5 text-emerald-500" />
                            <span>{editingId ? 'Edit Committee Member' : 'Create Committee Account'}</span>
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
                        <div
                            className={`mb-4 px-3.5 py-2.5 rounded-lg text-xs border ${
                                msg.type === 'ok'
                                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                                    : 'bg-red-500/10 border-red-500/30 text-red-300'
                            }`}
                        >
                            {msg.text}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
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
                                disabled={Boolean(editingId)}
                                value={form.username}
                                onChange={(e) => setForm({ ...form, username: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none disabled:opacity-50"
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
                        {!editingId && (
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">
                                    Password (min 8 chars)
                                </label>
                                <input
                                    type="password"
                                    required
                                    minLength={8}
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                                    placeholder="Strong password"
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Committee Role</label>
                            <select
                                value={form.role}
                                onChange={(e) => handleRoleChange(e.target.value as UserRole)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                            >
                                <option value="admin">Super Admin (Full Control)</option>
                                <option value="chief_editor">Chief Editor</option>
                                <option value="editor">Editor</option>
                                <option value="media_manager">Media Manager</option>
                                <option value="content_manager">Content Manager</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-2">
                                Module Permissions
                            </label>
                            <div className="grid grid-cols-2 gap-1.5 bg-slate-950 border border-slate-800 rounded-xl p-3">
                                {ALL_PERMISSIONS.map((perm) => (
                                    <label
                                        key={perm}
                                        className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer"
                                    >
                                        <input
                                            type="checkbox"
                                            disabled={form.role === 'admin'}
                                            checked={form.role === 'admin' || form.permissions.includes(perm)}
                                            onChange={() => togglePermission(perm)}
                                        />
                                        <span>{PERMISSION_LABELS[perm]}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                        >
                            <Plus className="w-4 h-4" />
                            <span>{saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Committee Account'}</span>
                        </button>
                    </form>
                </div>
            </div>

            <div className="lg:col-span-2">
                <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                    <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                        <Users className="w-5 h-5 text-emerald-500" />
                        <span>Editorial Committee Accounts ({users.length})</span>
                    </h2>

                    {users.length === 0 ? (
                        <p className="text-center py-10 text-slate-500 text-sm">No committee accounts found.</p>
                    ) : (
                        <div className="space-y-3">
                            {users.map((u) => (
                                <div
                                    key={u._id}
                                    className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3"
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                                <span className="font-semibold text-white text-sm">{u.name}</span>
                                                <span className="text-xs text-slate-500">@{u.username}</span>
                                                <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-200 uppercase">
                                                    {ROLE_LABELS[u.role] || u.role}
                                                </span>
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] border ${
                                                        u.status === 'active'
                                                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                                                    }`}
                                                >
                                                    {u.status}
                                                </span>
                                            </div>
                                            <p className="text-[11px] text-slate-500">
                                                Permissions: {(u.permissions || []).join(', ') || 'Role defaults'}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => startEdit(u)}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-emerald-400 text-xs cursor-pointer"
                                                title="Edit role & permissions"
                                            >
                                                <Edit3 className="w-3.5 h-3.5" />
                                                <span>Edit</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setResetPasswordId(resetPasswordId === u._id ? null : u._id);
                                                    setNewPassword('');
                                                }}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-sky-400 text-xs cursor-pointer"
                                                title="Reset password"
                                            >
                                                <KeyRound className="w-3.5 h-3.5" />
                                                <span>Password</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    updateUser(
                                                        u._id,
                                                        { revokeSessions: true },
                                                        `All active sessions revoked for @${u.username}.`
                                                    )
                                                }
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-amber-400 text-xs cursor-pointer"
                                                title="Revoke active sessions"
                                            >
                                                <LogOut className="w-3.5 h-3.5" />
                                                <span>Revoke</span>
                                            </button>
                                            {u.status === 'active' ? (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        updateUser(
                                                            u._id,
                                                            { status: 'suspended' },
                                                            `Account @${u.username} disabled.`
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-amber-400 hover:border-amber-500/40 text-xs cursor-pointer"
                                                >
                                                    <ShieldAlert className="w-3.5 h-3.5" />
                                                    <span>Disable</span>
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        updateUser(
                                                            u._id,
                                                            { status: 'active' },
                                                            `Account @${u.username} reactivated.`
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium cursor-pointer"
                                                >
                                                    <CheckCircle className="w-3.5 h-3.5" />
                                                    <span>Reactivate</span>
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(u._id)}
                                                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400 cursor-pointer"
                                                title="Delete User"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>

                                    {resetPasswordId === u._id && (
                                        <div className="pt-3 border-t border-slate-800 flex items-center gap-2">
                                            <input
                                                type="password"
                                                minLength={8}
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                placeholder="Enter new strong password (min 8 chars)"
                                                className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleResetPassword(u._id)}
                                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                                            >
                                                Set Password
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
