'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    Activity,
    BookOpen,
    Calendar,
    CheckCircle2,
    FileCheck,
    FileText,
    Home as HomeIcon,
    Inbox,
    LayoutDashboard,
    LogOut,
} from 'lucide-react';

const EDITOR_LINKS = [
    { href: '/magazine/editor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/magazine/editor/submissions', label: 'Submissions', icon: Inbox },
    { href: '/magazine/editor/review', label: 'Review', icon: FileCheck },
    { href: '/magazine/editor/articles', label: 'Articles', icon: FileText },
    { href: '/magazine/editor/approved', label: 'Approved', icon: CheckCircle2 },
    { href: '/magazine/editor/issues', label: 'Issues', icon: BookOpen },
    { href: '/magazine/editor/calendar', label: 'Calendar', icon: Calendar },
];

export default function EditorRouteShell({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
        router.push('/portal/login');
        router.refresh();
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-outfit">
            <nav className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-20">
                <div className="container mx-auto flex flex-wrap justify-between items-center gap-4">
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2 text-emerald-500 font-bold text-lg">
                            <Activity className="w-5 h-5" />
                            <span>SUHBA Editorial</span>
                        </div>
                        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 flex-wrap gap-1">
                            {EDITOR_LINKS.map((item) => {
                                const Icon = item.icon;
                                const active = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all ${
                                            active ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                                        }`}
                                    >
                                        <Icon className="w-3.5 h-3.5" />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                        <Link href="/magazine" className="text-slate-400 hover:text-emerald-400">
                            Magazine
                        </Link>
                        <Link href="/" className="text-slate-400 hover:text-white flex items-center gap-1">
                            <HomeIcon className="w-4 h-4" />
                            <span>Site</span>
                        </Link>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex items-center gap-1.5 text-slate-400 hover:text-red-400 bg-slate-800/50 px-3 py-1.5 rounded-lg"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Sign Out</span>
                        </button>
                    </div>
                </div>
            </nav>
            <main className="container mx-auto px-4 py-8">
                <h1 className="text-xl font-bold text-white mb-6">{title}</h1>
                {children}
            </main>
        </div>
    );
}
