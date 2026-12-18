'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Activity, Home as HomeIcon, LogOut, Shield } from 'lucide-react';
import MagazineAdminModule from '@/components/portal/MagazineAdminModule';
import type { PermissionKey, UserRole } from '@/lib/jwt';

export default function MagazineDashboardShell({
    name,
    role,
    permissions,
}: {
    name: string;
    role: UserRole;
    permissions: PermissionKey[];
}) {
    const router = useRouter();

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
        } catch (err) {
            console.error('Logout error:', err);
        }
        router.push(role === 'admin' ? '/admin/login' : '/admin/magazine');
        router.refresh();
    };

    return (
        <div className="font-outfit min-h-screen bg-slate-950 text-slate-200">
            <nav className="bg-slate-900 border-b border-slate-800 p-4">
                <div className="container mx-auto flex flex-col lg:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-3">
                        <Activity className="text-emerald-500" />
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-lg font-bold text-white leading-tight">
                                    SUHBA Magazine CMS
                                </h1>
                                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                                    MAGAZINE CMS
                                </span>
                            </div>
                            <p className="text-[11px] text-slate-400">
                                {name} •{' '}
                                <span className="uppercase text-emerald-400 font-semibold">
                                    {role.replace(/_/g, ' ')}
                                </span>
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3">
                        {role === 'admin' && (
                            <Link
                                href="/admin/dashboard"
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/30 text-xs font-semibold text-emerald-300 hover:bg-emerald-600 hover:text-white transition-colors"
                            >
                                <Shield className="w-3.5 h-3.5" />
                                <span>Main Admin Panel</span>
                            </Link>
                        )}
                        <Link
                            href="/magazine"
                            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
                        >
                            <HomeIcon className="w-4 h-4" /> Public Site
                        </Link>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
                        >
                            <LogOut className="w-4 h-4" /> Logout
                        </button>
                    </div>
                </div>
            </nav>

            <main className="container mx-auto p-4 sm:p-8">
                <MagazineAdminModule permissions={permissions} />
            </main>
        </div>
    );
}
