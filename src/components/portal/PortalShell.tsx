'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Activity, Bell, Home as HomeIcon, LogOut, LucideIcon } from 'lucide-react';

export interface PortalTabItem {
    id: string;
    label: string;
    icon: LucideIcon;
}

interface PortalShellProps {
    title: string;
    subtitle?: string;
    tabs: PortalTabItem[];
    activeTab: string;
    onTabChange: (tabId: string) => void;
    logoutRedirect?: string;
    children: React.ReactNode;
}

export default function PortalShell({
    title,
    subtitle,
    tabs,
    activeTab,
    onTabChange,
    logoutRedirect = '/portal/login',
    children,
}: PortalShellProps) {
    const router = useRouter();
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        let active = true;
        fetch('/api/notifications')
            .then((r) => r.json())
            .then((json) => {
                if (active && json.success && Array.isArray(json.data)) {
                    setUnreadCount(json.data.filter((item: { isRead?: boolean }) => !item.isRead).length);
                }
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, [activeTab]);

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
        } catch (err) {
            console.error('Logout error:', err);
        }
        router.push(logoutRedirect);
        router.refresh();
    };

    const hasNotificationsTab = tabs.some((t) => t.id === 'notifications');

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-outfit">
            <nav className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-20">
                <div className="container mx-auto flex flex-wrap justify-between items-center gap-4">
                    <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                        <div className="flex items-center gap-2 text-emerald-500 font-bold text-xl tracking-tight">
                            <Activity className="w-6 h-6" />
                            <div>
                                <span>{title}</span>
                                {subtitle && (
                                    <p className="text-[11px] font-normal text-slate-400 leading-none mt-0.5">
                                        {subtitle}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 flex-wrap gap-1">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => onTabChange(tab.id)}
                                        className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-all flex items-center gap-2 ${
                                            isActive
                                                ? 'bg-emerald-600 text-white shadow'
                                                : 'text-slate-400 hover:text-white'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4" />
                                        <span>{tab.label}</span>
                                        {tab.id === 'notifications' && unreadCount > 0 && (
                                            <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-amber-500 text-slate-950 font-bold">
                                                {unreadCount}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="flex items-center gap-3 sm:gap-4">
                        {hasNotificationsTab && activeTab !== 'notifications' && unreadCount > 0 && (
                            <button
                                type="button"
                                onClick={() => onTabChange('notifications')}
                                className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1.5 rounded-lg"
                            >
                                <Bell className="w-3.5 h-3.5" />
                                <span>{unreadCount} new</span>
                            </button>
                        )}
                        <Link
                            href="/magazine"
                            className="text-slate-400 hover:text-emerald-400 transition-colors text-xs sm:text-sm"
                        >
                            Magazine
                        </Link>
                        <Link
                            href="/"
                            className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors text-xs sm:text-sm"
                        >
                            <HomeIcon className="w-4 h-4" />
                            <span className="hidden sm:inline">View Site</span>
                        </Link>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex items-center gap-2 text-slate-400 hover:text-red-400 transition-colors text-xs sm:text-sm bg-slate-800/50 hover:bg-red-500/10 px-3 py-1.5 rounded-lg border border-transparent hover:border-red-500/20"
                        >
                            <LogOut className="w-4 h-4" />
                            <span>Sign Out</span>
                        </button>
                    </div>
                </div>
            </nav>

            <main className="container mx-auto px-4 py-8">{children}</main>
        </div>
    );
}
