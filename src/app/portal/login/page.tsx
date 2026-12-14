'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, BookOpen, Loader2, Lock, UserPlus } from 'lucide-react';

interface DarsOption {
    _id: string;
    name: string;
    place?: string;
}

const ROLE_HOME: Record<string, string> = {
    admin: '/admin/dashboard',
    chief_editor: '/magazine/editor/dashboard',
    editor: '/magazine/editor/dashboard',
    coordinator: '/magazine/coordinator/dashboard',
    student: '/student',
    reader: '/magazine',
};

export default function PortalLoginPage() {
    const router = useRouter();
    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [darsList, setDarsList] = useState<DarsOption[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const [loginForm, setLoginForm] = useState({ username: '', password: '' });
    const [regForm, setRegForm] = useState({
        name: '',
        username: '',
        email: '',
        password: '',
        darsId: '',
    });

    useEffect(() => {
        fetch('/api/dars')
            .then((r) => r.json())
            .then((json) => {
                if (json.success && Array.isArray(json.data)) setDarsList(json.data);
            })
            .catch(() => {});
    }, []);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccessMsg('');
        try {
            const res = await fetch('/api/auth/portal-login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(loginForm),
            });
            const json = await res.json();
            if (!res.ok || !json.success) {
                throw new Error(json.error || 'Invalid credentials');
            }
            const role = json.data?.role || 'student';
            router.push(ROLE_HOME[role] || '/student');
            router.refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccessMsg('');
        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(regForm),
            });
            const json = await res.json();
            if (!res.ok || !json.success) {
                throw new Error(json.error || 'Registration failed');
            }
            setSuccessMsg(
                json.message || 'Registration submitted! Wait for your Dars Coordinator to approve your account.'
            );
            setRegForm({ name: '', username: '', email: '', password: '', darsId: '' });
            setMode('login');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="font-outfit min-h-screen flex items-center justify-center bg-slate-950 px-4 py-12">
            <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
                <div className="text-center mb-6">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 mx-auto mb-4">
                        {mode === 'login' ? <Lock className="w-6 h-6" /> : <UserPlus className="w-6 h-6" />}
                    </div>
                    <h1 className="text-2xl font-bold text-white">SUHBA Magazine Portal</h1>
                    <p className="text-slate-400 text-sm mt-1">
                        Student, Coordinator, Editorial & Admin Access
                    </p>
                </div>

                <div className="grid grid-cols-2 bg-slate-950 p-1 rounded-xl border border-slate-800 mb-6">
                    <button
                        type="button"
                        onClick={() => {
                            setMode('login');
                            setError('');
                        }}
                        className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                            mode === 'login'
                                ? 'bg-emerald-600 text-white'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        Sign In
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setMode('register');
                            setError('');
                        }}
                        className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                            mode === 'register'
                                ? 'bg-emerald-600 text-white'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        Student Register
                    </button>
                </div>

                {error && (
                    <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg text-xs">
                        {error}
                    </div>
                )}
                {successMsg && (
                    <div className="mb-5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 px-4 py-3 rounded-lg text-xs">
                        {successMsg}
                    </div>
                )}

                {mode === 'login' ? (
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1">Username</label>
                            <input
                                type="text"
                                required
                                value={loginForm.username}
                                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white text-sm focus:border-emerald-500 focus:outline-none"
                                placeholder="Enter username"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1">Password</label>
                            <input
                                type="password"
                                required
                                value={loginForm.password}
                                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white text-sm focus:border-emerald-500 focus:outline-none"
                                placeholder="••••••••"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                            <span>Sign In</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleRegister} className="space-y-3.5">
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
                            <input
                                type="text"
                                required
                                value={regForm.name}
                                onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1">Username</label>
                            <input
                                type="text"
                                required
                                value={regForm.username}
                                onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1">Select Your Dars</label>
                            <select
                                required
                                value={regForm.darsId}
                                onChange={(e) => setRegForm({ ...regForm, darsId: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                            >
                                <option value="">Choose Dars Center</option>
                                {darsList.map((d) => (
                                    <option key={d._id} value={d._id}>
                                        {d.name}
                                        {d.place ? ` (${d.place})` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1">Email (Optional)</label>
                            <input
                                type="email"
                                value={regForm.email}
                                onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1">Password</label>
                            <input
                                type="password"
                                required
                                minLength={6}
                                value={regForm.password}
                                onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm focus:border-emerald-500 focus:outline-none"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                            <span>Register Student Account</span>
                        </button>
                    </form>
                )}

                <div className="mt-6 pt-5 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
                    <Link href="/magazine" className="inline-flex items-center gap-1 hover:text-emerald-400">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Read Magazine</span>
                    </Link>
                    <Link href="/admin/login" className="hover:text-slate-300">
                        Super Admin Login
                    </Link>
                </div>
            </div>
        </div>
    );
}
