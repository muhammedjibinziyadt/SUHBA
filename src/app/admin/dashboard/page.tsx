
'use client';

import { useState } from 'react';
import {
    Activity,
    BarChart3,
    Bell,
    BookOpen,
    Building2,
    FileCheck,
    Home as HomeIcon,
    Image as ImageIcon,
    Inbox,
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
import IssueBuilderManager from '@/components/portal/IssueBuilderManager';
import EditorialQueueManager from '@/components/portal/EditorialQueueManager';
import DarsManager from '@/components/portal/DarsManager';
import UserManager from '@/components/portal/UserManager';
import AnalyticsPanel from '@/components/portal/AnalyticsPanel';
import NotificationsPanel from '@/components/portal/NotificationsPanel';

type AdminTab =
    | 'announcements'
    | 'banners'
    | 'core'
    | 'submissions'
    | 'issues'
    | 'articles'
    | 'dars'
    | 'users'
    | 'analytics'
    | 'notifications';

const ADMIN_TABS: Array<{ id: AdminTab; label: string; icon: typeof Megaphone }> = [
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'banners', label: 'Banners', icon: ImageIcon },
    { id: 'core', label: 'Core Committee', icon: Users },
    { id: 'submissions', label: 'Submissions', icon: Inbox },
    { id: 'issues', label: 'Issues & Builder', icon: BookOpen },
    { id: 'articles', label: 'Articles', icon: FileCheck },
    { id: 'dars', label: 'Dars', icon: Building2 },
    { id: 'users', label: 'Users', icon: UserCog },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'notifications', label: 'Notifications', icon: Bell },
];

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState<AdminTab>('announcements');
    const router = useRouter();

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
                <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
                    <h1 className="text-xl font-bold text-white flex items-center gap-2">
                        <Activity className="text-emerald-500" />
                        Admin Portal
                    </h1>
                    <div className="flex flex-wrap items-center justify-center gap-4">
                        <Link href="/" className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
                            <HomeIcon className="w-4 h-4" /> Home
                        </Link>
                        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 flex-wrap gap-1">
                            {ADMIN_TABS.map((tab) => {
                                const Icon = tab.icon;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-all ${
                                            activeTab === tab.id
                                                ? 'bg-slate-800 text-white shadow-lg'
                                                : 'text-slate-500 hover:text-slate-300'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4" />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                        <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
                            <LogOut className="w-4 h-4" /> Logout
                        </button>
                    </div>
                </div>
            </nav>

            <main className="container mx-auto p-4 sm:p-8">
                {activeTab === 'announcements' && <AnnouncementManager />}
                {activeTab === 'banners' && <BannerManager />}
                {activeTab === 'core' && <CoreMemberManager />}
                {activeTab === 'submissions' && <SubmissionsManager />}
                {activeTab === 'issues' && <IssueBuilderManager />}
                {activeTab === 'articles' && <EditorialQueueManager mode="editorial" />}
                {activeTab === 'dars' && <DarsManager mode="admin" />}
                {activeTab === 'users' && <UserManager mode="admin" />}
                {activeTab === 'analytics' && <AnalyticsPanel />}
                {activeTab === 'notifications' && <NotificationsPanel />}
            </main>
        </div>
    );
}

