'use client';

import { useState } from 'react';
import {
    Activity,
    BarChart3,
    Bell,
    BookOpen,
    Building2,
    Calendar,
    FileCheck,
    FilePlus,
    FileText,
    FolderOpen,
    Image as ImageIcon,
    Inbox,
    Layers,
    Settings,
    ShieldCheck,
    UserCheck,
    UserCog,
    Users,
} from 'lucide-react';
import AnalyticsPanel from './AnalyticsPanel';
import ArticleComposer from './ArticleComposer';
import AuthorManager from './AuthorManager';
import CategoryManager from './CategoryManager';
import DarsManager from './DarsManager';
import EditorialQueueManager from './EditorialQueueManager';
import IssueBuilderManager from './IssueBuilderManager';
import MagazineSettingsManager from './MagazineSettingsManager';
import MediaLibraryManager from './MediaLibraryManager';
import NotificationsPanel from './NotificationsPanel';
import PublishingCalendarPanel from './PublishingCalendarPanel';
import UserManager from './UserManager';

type MagazineAdminSection =
    | 'overview'
    | 'current_issue'
    | 'all_issues'
    | 'create_issue'
    | 'issue_builder'
    | 'articles'
    | 'submissions'
    | 'editorial_review'
    | 'categories'
    | 'dars'
    | 'students'
    | 'authors'
    | 'editorial_board'
    | 'coordinators'
    | 'media_library'
    | 'calendar'
    | 'analytics'
    | 'notifications'
    | 'settings';

const MAGAZINE_ADMIN_MENU: Array<{
    id: MagazineAdminSection;
    label: string;
    icon: typeof Activity;
}> = [
    { id: 'overview', label: '1. Magazine Overview', icon: Activity },
    { id: 'current_issue', label: '2. Current Issue', icon: BookOpen },
    { id: 'all_issues', label: '3. All Issues', icon: Layers },
    { id: 'create_issue', label: '4. Create New Issue', icon: FilePlus },
    { id: 'issue_builder', label: '5. Issue Builder', icon: BookOpen },
    { id: 'articles', label: '6. Articles', icon: FileText },
    { id: 'submissions', label: '7. Submissions', icon: Inbox },
    { id: 'editorial_review', label: '8. Editorial Review', icon: FileCheck },
    { id: 'categories', label: '9. Categories', icon: FolderOpen },
    { id: 'dars', label: '10. Dars Management', icon: Building2 },
    { id: 'students', label: '11. Students', icon: Users },
    { id: 'authors', label: '12. Authors', icon: UserCheck },
    { id: 'editorial_board', label: '13. Editorial Board', icon: ShieldCheck },
    { id: 'coordinators', label: '14. Coordinators', icon: UserCog },
    { id: 'media_library', label: '15. Media Library', icon: ImageIcon },
    { id: 'calendar', label: '16. Publishing Calendar', icon: Calendar },
    { id: 'analytics', label: '17. Analytics', icon: BarChart3 },
    { id: 'notifications', label: '18. Notifications', icon: Bell },
    { id: 'settings', label: '19. Magazine Settings', icon: Settings },
];

export default function MagazineAdminModule() {
    const [activeSection, setActiveSection] = useState<MagazineAdminSection>('overview');

    return (
        <div className="flex flex-col lg:flex-row gap-6">
            <aside className="w-full lg:w-64 shrink-0 bg-slate-900 border border-slate-800 rounded-2xl p-3 h-fit">
                <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-emerald-500">
                    Magazine Management
                </p>
                <div className="space-y-1">
                    {MAGAZINE_ADMIN_MENU.map((item) => {
                        const Icon = item.icon;
                        const active = activeSection === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setActiveSection(item.id)}
                                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2.5 transition-colors ${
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
                {(activeSection === 'overview' || activeSection === 'analytics') && <AnalyticsPanel />}
                {(activeSection === 'current_issue' ||
                    activeSection === 'all_issues' ||
                    activeSection === 'create_issue' ||
                    activeSection === 'issue_builder') && <IssueBuilderManager />}
                {activeSection === 'articles' && <ArticleComposer scope="editorial" />}
                {activeSection === 'submissions' && (
                    <EditorialQueueManager mode="editorial" defaultFilter="submitted" />
                )}
                {activeSection === 'editorial_review' && (
                    <EditorialQueueManager mode="editorial" defaultFilter="all" />
                )}
                {activeSection === 'categories' && <CategoryManager />}
                {activeSection === 'dars' && <DarsManager mode="admin" />}
                {activeSection === 'students' && <UserManager mode="admin" filterRole="student" />}
                {activeSection === 'authors' && <AuthorManager />}
                {activeSection === 'coordinators' && (
                    <UserManager mode="admin" filterRole="coordinator" />
                )}
                {activeSection === 'media_library' && <MediaLibraryManager />}
                {activeSection === 'calendar' && <PublishingCalendarPanel />}
                {activeSection === 'notifications' && <NotificationsPanel />}
                {(activeSection === 'editorial_board' || activeSection === 'settings') && (
                    <MagazineSettingsManager />
                )}
            </div>
        </div>
    );
}
