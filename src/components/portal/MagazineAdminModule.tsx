'use client';

import { useMemo, useState } from 'react';
import {
    Activity,
    BookOpen,
    Building2,
    Calendar,
    FileText,
    FolderOpen,
    History,
    Image as ImageIcon,
    Layers,
    Settings,
    UserCheck,
} from 'lucide-react';
import type { PermissionKey } from '@/lib/jwt';
import AnalyticsPanel from './AnalyticsPanel';
import ArticleComposer from './ArticleComposer';
import AuditLogPanel from './AuditLogPanel';
import AuthorManager from './AuthorManager';
import CategoryManager from './CategoryManager';
import DarsManager from './DarsManager';
import IssueBuilderManager from './IssueBuilderManager';
import MagazineSettingsManager from './MagazineSettingsManager';
import MediaLibraryManager from './MediaLibraryManager';
import PublishingCalendarPanel from './PublishingCalendarPanel';

type MagazineAdminSection =
    | 'overview'
    | 'editions'
    | 'articles'
    | 'categories'
    | 'authors'
    | 'dars'
    | 'media_library'
    | 'calendar'
    | 'settings'
    | 'audit';

const MAGAZINE_ADMIN_MENU: Array<{
    id: MagazineAdminSection;
    label: string;
    icon: typeof Activity;
    requiredPermission: PermissionKey;
}> = [
    { id: 'overview', label: 'Overview & Analytics', icon: Activity, requiredPermission: 'analytics' },
    { id: 'editions', label: 'Monthly Editions & Builder', icon: BookOpen, requiredPermission: 'issues' },
    { id: 'articles', label: 'Article Editor', icon: FileText, requiredPermission: 'articles' },
    { id: 'categories', label: 'Categories', icon: FolderOpen, requiredPermission: 'categories' },
    { id: 'authors', label: 'Authors', icon: UserCheck, requiredPermission: 'authors' },
    { id: 'dars', label: '41 Dars Institutions', icon: Building2, requiredPermission: 'dars' },
    { id: 'media_library', label: 'Media & PDF Library', icon: ImageIcon, requiredPermission: 'media' },
    { id: 'calendar', label: 'Publishing Calendar', icon: Calendar, requiredPermission: 'issues' },
    { id: 'settings', label: 'Branding, SEO & Settings', icon: Settings, requiredPermission: 'settings' },
    { id: 'audit', label: 'Activity Logs', icon: History, requiredPermission: 'audit' },
];

export default function MagazineAdminModule({
    permissions = [],
}: {
    permissions?: PermissionKey[];
}) {
    const visibleMenu = useMemo(() => {
        if (!permissions || permissions.length === 0) return MAGAZINE_ADMIN_MENU;
        return MAGAZINE_ADMIN_MENU.filter((m) => permissions.includes(m.requiredPermission));
    }, [permissions]);

    const [activeSection, setActiveSection] = useState<MagazineAdminSection>(
        () => visibleMenu[0]?.id || 'overview'
    );

    const canPublish = permissions.includes('publish');
    const resolvedSection = visibleMenu.some((m) => m.id === activeSection)
        ? activeSection
        : visibleMenu[0]?.id || 'overview';

    return (
        <div className="flex flex-col lg:flex-row gap-6">
            <aside className="w-full lg:w-64 shrink-0 bg-slate-900 border border-slate-800 rounded-2xl p-3 h-fit">
                <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-emerald-500 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Committee Magazine CMS</span>
                </p>
                <div className="space-y-1">
                    {visibleMenu.map((item) => {
                        const Icon = item.icon;
                        const active = resolvedSection === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setActiveSection(item.id)}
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
            </aside>

            <div className="flex-1 min-w-0">
                {resolvedSection === 'overview' && <AnalyticsPanel />}
                {resolvedSection === 'editions' && <IssueBuilderManager />}
                {resolvedSection === 'articles' && <ArticleComposer canPublish={canPublish} />}
                {resolvedSection === 'categories' && <CategoryManager />}
                {resolvedSection === 'authors' && <AuthorManager />}
                {resolvedSection === 'dars' && <DarsManager mode="admin" />}
                {resolvedSection === 'media_library' && <MediaLibraryManager />}
                {resolvedSection === 'calendar' && <PublishingCalendarPanel />}
                {resolvedSection === 'settings' && <MagazineSettingsManager />}
                {resolvedSection === 'audit' && <AuditLogPanel />}
            </div>
        </div>
    );
}
