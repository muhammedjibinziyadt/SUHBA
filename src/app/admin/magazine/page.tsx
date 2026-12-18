'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, BookOpen, Loader2 } from 'lucide-react';

export default function MagazineCommitteeLogin() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, portal: 'magazine' }),
            });
            const json = await res.json();
            if (!res.ok || !json.success) {
                throw new Error(json.error || 'Invalid credentials');
            }
            router.push('/admin/magazine/dashboard');
            router.refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Sign in failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="font-outfit min-h-screen flex items-center justify-center bg-slate-950 px-4 py-12">
            <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
                <div className="flex justify-center mb-6">
                    <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-500">
                        <BookOpen className="w-6 h-6" />
                    </div>
                </div>

                <h1 className="text-2xl font-bold text-white text-center mb-1.5">Magazine Committee</h1>
                <p className="text-slate-400 text-center mb-7 text-xs">
                    SUHBA Digital Magazine Editorial CMS access
                </p>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">
                            Username or Email
                        </label>
                        <input
                            type="text"
                            required
                            autoComplete="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Magazine committee username"
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">
                            Password
                        </label>
                        <input
                            type="password"
                            required
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                        />
                    </div>

                    {error && (
                        <div className="text-red-400 text-xs text-center bg-red-500/10 border border-red-500/20 px-3 py-2.5 rounded-lg">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                    >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                        <span>{loading ? 'Signing in...' : 'Sign In to Magazine CMS'}</span>
                    </button>
                </form>

                <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between gap-2 text-xs">
                    <Link
                        href="/magazine"
                        className="inline-flex items-center gap-1.5 text-slate-500 hover:text-emerald-400 transition-colors"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Public Magazine</span>
                    </Link>
                    <Link
                        href="/admin/login"
                        className="text-slate-400 hover:text-emerald-400 font-medium transition-colors"
                    >
                        Main Admin Login
                    </Link>
                </div>
            </div>
        </div>
    );
}
