'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    BookOpen,
    Building2,
    FileText,
    FolderOpen,
    Home,
    Info,
    Layers,
    Search,
    Sparkles,
    Users,
} from 'lucide-react';

const SUB_NAV_ITEMS = [
    { href: '/magazine', label: 'ഹോം', icon: Home, exact: true },
    { href: '/magazine/current-issue', label: 'നിലവിലെ പതിപ്പ്', icon: Sparkles },
    { href: '/magazine/issues', label: 'പതിപ്പുകൾ', icon: BookOpen },
    { href: '/magazine/articles', label: 'രചനകൾ', icon: FileText },
    { href: '/magazine/categories', label: 'വിഭാഗങ്ങൾ', icon: FolderOpen },
    { href: '/magazine/authors', label: 'എഴുത്തുകാർ', icon: Users },
    { href: '/magazine/dars', label: 'ദർസുകൾ', icon: Building2 },
    { href: '/magazine/search', label: 'തിരയുക', icon: Search },
    { href: '/magazine/about', label: 'കുറിച്ച്', icon: Info },
    { href: '/magazine/editorial-board', label: 'എഡിറ്റോറിയൽ', icon: Layers },
];

export default function MagazineSubNav() {
    const pathname = usePathname();

    return (
        <nav
            aria-label="Magazine navigation"
            className="border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/50 backdrop-blur-md pt-20 sm:pt-24 pb-3 px-4"
        >
            <div className="container mx-auto max-w-6xl flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {SUB_NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.exact
                        ? pathname === item.href
                        : pathname === item.href || pathname?.startsWith(`${item.href}/`);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            prefetch={true}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all shrink-0 ${
                                isActive
                                    ? 'bg-emerald-600 text-white shadow-sm'
                                    : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-emerald-600 dark:hover:text-emerald-400'
                            }`}
                        >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
