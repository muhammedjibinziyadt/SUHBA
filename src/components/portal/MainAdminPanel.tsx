'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    Activity,
    BookOpen,
    Building2,
    FileText,
    History,
    Home as HomeIcon,
    Image as ImageIcon,
    Inbox,
    Layout,
    Lock,
    LogOut,
    Mail,
    Megaphone,
    Menu,
    Palette,
    Search,
    Settings,
    Share2,
    Shield,
    ShieldCheck,
    Sparkles,
    UserCog,
    Users,
} from 'lucide-react';
import AnalyticsPanel from '@/components/portal/AnalyticsPanel';
import AuditLogPanel from '@/components/portal/AuditLogPanel';
import AnnouncementManager from '@/components/admin/AnnouncementManager';
import BannerManager from '@/components/admin/BannerManager';
import CoreMemberManager from '@/components/admin/CoreMemberManager';
import SubmissionsManager from '@/components/admin/SubmissionsManager';
import DarsManager from '@/components/portal/DarsManager';
import UserManager from '@/components/portal/UserManager';
import MediaLibraryManager from '@/components/portal/MediaLibraryManager';
import HomepageCmsManager from '@/components/portal/HomepageCmsManager';
import HeaderCmsManager from '@/components/portal/HeaderCmsManager';
import PagesCmsManager from '@/components/portal/PagesCmsManager';
import MainAdminSettingsSections from '@/components/portal/MainAdminSettingsSections';

type MainAdminTab =
    | 'overview'
    | 'homepage'
    | 'hero'
    | 'header'
    | 'pages'
    | 'dars'
    | 'core'
    | 'announcements'
    | 'banners'
    | 'prebooks'
    | 'media'
    | 'branding'
    | 'logos'
    | 'seo'
    | 'social'
    | 'contact'
    | 'general'
    | 'users'
    | 'roles'
    | 'audit'
    | 'security';

const NAV_GROUPS: Array<{
    group: string;
    items: Array<{ id: MainAdminTab; label: string; icon: typeof Activity }>;
}> = [
    {
        group: 'DASHBOARD',
        items: [{ id: 'overview', label: 'Overview & Analytics', icon: Activity }],
    },
    {
        group: 'WEBSITE CMS',
        items: [
            { id: 'homepage', label: 'Homepage Builder', icon: Layout },
            { id: 'hero', label: 'Hero Section', icon: Sparkles },
            { id: 'header', label: 'Header & Navigation', icon: Menu },
            { id: 'pages', label: 'All Website Pages', icon: FileText },
            { id: 'dars', label: '41 Dars Institutions', icon: Building2 },
            { id: 'core', label: 'Core Committee (സുഹ്ബ കമ്മിറ്റി)', icon: Users },
            { id: 'announcements', label: 'Announcements', icon: Megaphone },
            { id: 'banners', label: 'Banners & Schedule', icon: ImageIcon },
            { id: 'prebooks', label: 'Pre-books & Contact', icon: Inbox },
            { id: 'media', label: 'Media Library', icon: ImageIcon },
        ],
    },
    {
        group: 'DESIGN, SEO & SETTINGS',
        items: [
            { id: 'branding', label: 'Website Branding & Design', icon: Palette },
            { id: 'logos', label: 'Logo & Favicon', icon: ImageIcon },
            { id: 'seo', label: 'SEO & Analytics', icon: Search },
            { id: 'social', label: 'Social Media Management', icon: Share2 },
            { id: 'contact', label: 'Contact & Email Settings', icon: Mail },
            { id: 'general', label: 'General Website Settings', icon: Settings },
        ],
    },
    {
        group: 'ACCESS MANAGEMENT',
        items: [
            { id: 'users', label: 'Committee Users', icon: UserCog },
            { id: 'roles', label: 'Roles & Permissions', icon: ShieldCheck },
            { id: 'audit', label: 'Admin Activity Logs', icon: History },
            { id: 'security', label: 'Security Settings', icon: Lock },
        ],
    },
];

export default function MainAdminPanel({
    adminName,
    adminRole,
}: {
    adminName: string;
    adminRole: string;
}) {
    const [activeTab, setActiveTab] = useState<MainAdminTab>('homepage');
    const [darsVisible, setDarsVisible] = useState(true);
    const [togglingDars, setTogglingDars] = useState(false);
    const router = useRouter();

    useEffect(() => {
        fetch('/api/magazine-settings', { cache: 'no-store' })
            .then((r) => r.json())
            .then((json) => {
                if (json?.success && json.data) {
                    setDarsVisible(json.data.darsDirectoryVisible !== false);
                }
            })
            .catch(() => {});
    }, []);

    const handleToggleDarsVisibility = async () => {
        const next = !darsVisible;
        setTogglingDars(true);
        try {
            const res = await fetch('/api/magazine-settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ darsDirectoryVisible: next }),
            });
            if (res.ok) setDarsVisible(next);
        } finally {
            setTogglingDars(false);
        }
    };

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
        } catch (err) {
            console.error('Logout error:', err);
        }
        router.push('/admin/login');
        router.refresh();
    };

    return (
        <div className="font-outfit min-h-screen bg-slate-950 text-slate-200">
            <nav className="bg-slate-900 border-b border-slate-800 p-4">
                <div className="container mx-auto flex flex-col lg:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-3">
                        <Shield className="text-emerald-500 w-6 h-6" />
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-lg font-bold text-white leading-tight">
                                    SUHBA Main Admin Panel
                                </h1>
                                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                                    COMPLETE WEBSITE CMS
                                </span>
                            </div>
                            <p className="text-[11px] text-slate-400">
                                {adminName} •{' '}
                                <span className="uppercase text-emerald-400 font-semibold">
                                    {adminRole.replace(/_/g, ' ')}
                                </span>
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            href="/admin/magazine/dashboard"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/30 text-xs font-semibold text-emerald-300 hover:bg-emerald-600 hover:text-white transition-colors"
                        >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Open Magazine CMS</span>
                        </Link>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
                        >
                            <HomeIcon className="w-4 h-4" />
                            <span>Public Site</span>
                        </Link>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
                        >
                            <LogOut className="w-4 h-4" />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </nav>

            <main className="container mx-auto p-4 sm:p-8">
                <div className="flex flex-col lg:flex-row gap-6">
                    <aside className="w-full lg:w-72 shrink-0 bg-slate-900 border border-slate-800 rounded-2xl p-4 h-fit space-y-5">
                        {NAV_GROUPS.map((group) => (
                            <div key={group.group} className="space-y-1">
                                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-emerald-500">
                                    {group.group}
                                </p>
                                <div className="space-y-0.5">
                                    {group.items.map((item) => {
                                        const Icon = item.icon;
                                        const active = activeTab === item.id;
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => setActiveTab(item.id)}
                                                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                                                    active
                                                        ? 'bg-emerald-600 text-white shadow'
                                                        : 'text-slate-400 hover:bg-slate-800/70 hover:text-white'
                                                }`}
                                            >
                                                <Icon className="w-3.5 h-3.5 shrink-0" />
                                                <span className="truncate">{item.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </aside>

                    <div className="flex-1 min-w-0">
                        {activeTab === 'overview' && <AnalyticsPanel />}
                        {activeTab === 'homepage' && <HomepageCmsManager key="sections" initialSubTab="sections" />}
                        {activeTab === 'hero' && <HomepageCmsManager key="hero" initialSubTab="hero" />}
                        {activeTab === 'header' && <HeaderCmsManager />}
                        {activeTab === 'pages' && <PagesCmsManager />}

                        {activeTab === 'dars' && (
                            <div className="space-y-4">
                                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-semibold text-white">Public Dars Directory Visibility</p>
                                        <p className="text-xs text-slate-400">
                                            Control whether the 41 Dars directory is publicly visible on `/dars` and `/magazine/dars`.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        disabled={togglingDars}
                                        onClick={handleToggleDarsVisibility}
                                        className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                                            darsVisible
                                                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                        }`}
                                    >
                                        {darsVisible ? 'Publicly Visible' : 'Hidden from Public'}
                                    </button>
                                </div>
                                <DarsManager mode="admin" />
                            </div>
                        )}

                        {activeTab === 'core' && <CoreMemberManager />}
                        {activeTab === 'announcements' && <AnnouncementManager />}
                        {activeTab === 'banners' && <BannerManager />}
                        {activeTab === 'prebooks' && <SubmissionsManager />}
                        {activeTab === 'media' && <MediaLibraryManager />}
                        {activeTab === 'users' && <UserManager />}
                        {activeTab === 'audit' && <AuditLogPanel />}

                        {(activeTab === 'branding' ||
                            activeTab === 'logos' ||
                            activeTab === 'seo' ||
                            activeTab === 'social' ||
                            activeTab === 'contact' ||
                            activeTab === 'general' ||
                            activeTab === 'roles' ||
                            activeTab === 'security') && (
                            <MainAdminSettingsSections mode={activeTab} />
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
