'use client';

import { useEffect, useMemo, useState } from 'react';
import {
    Activity,
    BookOpen,
    Building2,
    History,
    Home as HomeIcon,
    Image as ImageIcon,
    Inbox,
    Loader2,
    LogOut,
    Megaphone,
    UserCog,
    Users,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AnnouncementManager from '@/components/admin/AnnouncementManager';
import BannerManager from '@/components/admin/BannerManager';
import CoreMemberManager from '@/components/admin/CoreMemberManager';
import SubmissionsManager from '@/components/admin/SubmissionsManager';
import AuditLogPanel from '@/components/portal/AuditLogPanel';
import MagazineAdminModule from '@/components/portal/MagazineAdminModule';
import DarsManager from '@/components/portal/DarsManager';
import UserManager from '@/components/portal/UserManager';
import type { PermissionKey, SessionPayload } from '@/lib/jwt';

type AdminTab =
    | 'magazine'
    | 'dars'
    | 'announcements'
    | 'banners'
    | 'core'
    | 'submissions'
    | 'users'
    | 'audit';

const ADMIN_TABS: Array<{
    id: AdminTab;
    label: string;
    icon: typeof Megaphone;
    permissionsAny: PermissionKey[];
}> = [
    {
        id: 'magazine',
        label: 'Magazine CMS',
        icon: BookOpen,
        permissionsAny: ['analytics', 'issues', 'articles', 'categories', 'authors', 'media', 'settings'],
    },
    { id: 'dars', label: 'Dars Directory', icon: Building2, permissionsAny: ['dars'] },
    { id: 'announcements', label: 'Announcements', icon: Megaphone, permissionsAny: ['site_content'] },
    { id: 'banners', label: 'Banners', icon: ImageIcon, permissionsAny: ['site_content', 'media'] },
    { id: 'core', label: 'Core Committee', icon: Users, permissionsAny: ['site_content'] },
    { id: 'submissions', label: 'Pre-books & Contact', icon: Inbox, permissionsAny: ['site_content'] },
    { id: 'users', label: 'Committee Users', icon: UserCog, permissionsAny: ['users'] },
    { id: 'audit', label: 'Activity Logs', icon: History, permissionsAny: ['audit'] },
];

export default function AdminDashboard() {
    const [session, setSession] = useState<SessionPayload | null>(null);
    const [loadingSession, setLoadingSession] = useState(true);
    const [activeTab, setActiveTab] = useState<AdminTab>('magazine');
    const router = useRouter();

    useEffect(() => {
        let active = true;
        fetch('/api/auth/me')
            .then((r) => {
                if (r.status === 401) {
                    router.replace('/admin/login');
                    return null;
                }
                return r.json();
            })
            .then((json) => {
                if (!active || !json) return;
                if (json.success && json.data) {
                    setSession(json.data);
                } else {
                    router.replace('/admin/login');
                }
            })
            .catch(() => {
                if (active) router.replace('/admin/login');
            })
            .finally(() => {
                if (active) setLoadingSession(false);
            });
        return () => {
            active = false;
        };
    }, [router]);

    const permissions: PermissionKey[] = useMemo(() => {
        if (!session) return [];
        if (session.role === 'admin') {
            return [
                'articles',
                'issues',
                'publish',
                'categories',
                'authors',
                'dars',
                'media',
                'site_content',
                'settings',
                'users',
                'audit',
                'analytics',
            ];
        }
        return session.permissions || [];
    }, [session]);

    const visibleTabs = useMemo(() => {
        return ADMIN_TABS.filter((tab) =>
            tab.permissionsAny.some((perm) => permissions.includes(perm))
        );
    }, [permissions]);

    const resolvedTab = visibleTabs.some((t) => t.id === activeTab)
        ? activeTab
        : visibleTabs[0]?.id || 'magazine';

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
        } catch (err) {
            console.error('Logout error:', err);
        }
        router.push('/admin/login');
        router.refresh();
    };

    if (loadingSession) {
        return (
            <div className="font-outfit min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
                <span>Verifying committee session...</span>
            </div>
        );
    }

    if (!session) return null;

    return (
        <div className="font-outfit min-h-screen bg-slate-950 text-slate-200">
            <nav className="bg-slate-900 border-b border-slate-800 p-4">
                <div className="container mx-auto flex flex-col xl:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-3">
                        <Activity className="text-emerald-500" />
                        <div>
                            <h1 className="text-lg font-bold text-white leading-tight">
                                SUHBA Committee Dashboard
                            </h1>
                            <p className="text-[11px] text-slate-400">
                                {session.name} •{' '}
                                <span className="uppercase text-emerald-400 font-semibold">
                                    {session.role.replace(/_/g, ' ')}
                                </span>
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <Link
                            href="/magazine"
                            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
                        >
                            <HomeIcon className="w-4 h-4" /> Public Site
                        </Link>
                        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 flex-wrap gap-1">
                            {visibleTabs.map((tab) => {
                                const Icon = tab.icon;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs transition-all cursor-pointer ${
                                            resolvedTab === tab.id
                                                ? 'bg-slate-800 text-white shadow-lg'
                                                : 'text-slate-500 hover:text-slate-300'
                                        }`}
                                    >
                                        <Icon className="w-3.5 h-3.5" />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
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
                {resolvedTab === 'magazine' && <MagazineAdminModule permissions={permissions} />}
                {resolvedTab === 'dars' && <DarsManager mode="admin" />}
                {resolvedTab === 'announcements' && <AnnouncementManager />}
                {resolvedTab === 'banners' && <BannerManager />}
                {resolvedTab === 'core' && <CoreMemberManager />}
                {resolvedTab === 'submissions' && <SubmissionsManager />}
                {resolvedTab === 'users' && <UserManager />}
                {resolvedTab === 'audit' && <AuditLogPanel />}
            </main>
        </div>
    );
}
