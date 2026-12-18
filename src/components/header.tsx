'use client'

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { cn } from '@/app/lib/utils';
import { DATA } from '@/data/links';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { ModeToggle } from '@/components/mode-toggle';
import { useAnnouncement } from '@/lib/providers/announcement-provider';
import { useSiteSettings } from '@/lib/providers/site-settings-provider';
import { SocialLinksRow } from '@/components/SocialLinksRow';
import { isPortalPath } from '@/lib/portal-routes';

export default function Header() {
    const [isScrolled, setIsScrolled] = useState(false);
    const pathname = usePathname();
    const { isVisible, height } = useAnnouncement();
    const { socialLinks, websiteName, websiteLogo, headerConfig } = useSiteSettings();
    const [topOffset, setTopOffset] = useState(0);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const isAdminRoute = isPortalPath(pathname);

    useEffect(() => {
        if (isAdminRoute) return;

        const handleScroll = () => {
            const currentScroll = window.scrollY;
            setIsScrolled(currentScroll > 20);

            if (isVisible) {
                setTopOffset(Math.max(0, height - currentScroll));
            } else {
                setTopOffset(0);
            }
        };

        window.addEventListener('scroll', handleScroll);
        handleScroll();

        return () => window.removeEventListener('scroll', handleScroll);
    }, [isAdminRoute, isVisible, height]);

    if (isAdminRoute || headerConfig.visible === false) return null;

    const activeNavItems = (headerConfig.navItems || []).filter((item) => item.isActive !== false);
    const logoSizeClass =
        headerConfig.logoSize === 'sm'
            ? 'w-7 h-7 md:w-8 md:h-8'
            : headerConfig.logoSize === 'lg'
            ? 'w-10 h-10 md:w-12 md:h-12'
            : 'w-8 h-8 md:w-10 md:h-10';

    return (
        <header
            style={{ top: `${topOffset}px` }}
            className={cn(
                "font-outfit fixed left-0 right-0 z-50 transition-all duration-300 md:py-4 py-3 px-4",
                isScrolled
                    ? "bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shadow-sm"
                    : "bg-transparent"
            )}
        >
            <div className={cn(
                "mx-auto max-w-7xl flex items-center justify-between transition-all duration-300",
                isScrolled ? "" : "bg-white/50 dark:bg-black/20 backdrop-blur-sm rounded-full px-6 py-2 border border-white/20"
            )}>
                <Link href="/" prefetch={true} className="flex items-center gap-2 group">
                    <div className={cn("relative overflow-hidden rounded-full bg-white p-1 border border-emerald-500/20 group-hover:border-emerald-500/50 transition-colors", logoSizeClass)}>
                        <Image
                            src={websiteLogo || "/logo.png"}
                            alt={`${websiteName || 'SUHBA'} Logo`}
                            width={48}
                            height={48}
                            unoptimized={Boolean(websiteLogo && websiteLogo.startsWith('http'))}
                            className="object-contain w-full h-full"
                        />
                    </div>
                    <span className="font-poppins font-bold text-lg md:text-xl text-slate-900 dark:text-white tracking-tight group-hover:text-emerald-600 transition-colors">
                        {websiteName || 'SUHBA'}
                    </span>
                </Link>

                <nav className="hidden md:flex items-center gap-1">
                    {activeNavItems.map((item) => {
                        const hasChildren = Array.isArray(item.children) && item.children.length > 0;
                        return (
                            <div key={`${item.href}-${item.label}`} className="relative group">
                                <Link
                                    href={item.href}
                                    prefetch={true}
                                    className={cn(
                                        "px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 inline-flex items-center gap-1",
                                        pathname === item.href
                                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                                            : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                                    )}
                                >
                                    <span>{item.label}</span>
                                    {hasChildren && <ChevronDown className="w-3.5 h-3.5 opacity-70" />}
                                </Link>
                                {hasChildren && (
                                    <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-150 absolute left-0 top-full pt-2 min-w-[180px] z-50">
                                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-1.5 space-y-0.5">
                                            {item.children.map((child, cIdx) => (
                                                <Link
                                                    key={`${child.href}-${cIdx}`}
                                                    href={child.href}
                                                    className="block px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                                                >
                                                    {child.label}
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </nav>

                <div className="flex items-center gap-3">
                    {headerConfig.showSocialIcons !== false && (
                        <div className="hidden lg:flex items-center pr-3 border-r border-slate-200 dark:border-slate-700 mr-2">
                            <SocialLinksRow links={socialLinks} variant="header" />
                        </div>
                    )}

                    <Link href={headerConfig.ctaUrl || "/contact"} prefetch={true} className="hidden sm:flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-2.5 rounded-full text-sm font-medium hover:scale-105 transition-transform shadow-lg hover:shadow-xl">
                        <span>{headerConfig.ctaText || 'Join Us'}</span>
                        <ArrowRight className="w-4 h-4" />
                    </Link>

                    <ModeToggle />

                    <button
                        type="button"
                        onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                        aria-label="Toggle navigation menu"
                        aria-expanded={isMobileMenuOpen}
                        className="md:hidden p-2 rounded-full text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                        {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>
            </div>

            {isMobileMenuOpen && (
                <div className="md:hidden mx-auto max-w-7xl mt-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl border border-slate-200/70 dark:border-slate-800 p-4 shadow-2xl">
                    <nav className="flex flex-col gap-1">
                        {activeNavItems.map((item) => {
                            const matched = DATA.navbar.find((n) => n.href === item.href);
                            const Icon = matched?.icon;
                            const isActive = pathname === item.href;
                            return (
                                <div key={`${item.href}-${item.label}`}>
                                    <Link
                                        href={item.href}
                                        prefetch={true}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className={cn(
                                            "flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all",
                                            isActive
                                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                                                : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                                        )}
                                    >
                                        {Icon ? <Icon className="w-4 h-4" /> : null}
                                        <span>{item.label}</span>
                                    </Link>
                                    {Array.isArray(item.children) && item.children.length > 0 && (
                                        <div className="pl-8 space-y-1">
                                            {item.children.map((child, cIdx) => (
                                                <Link
                                                    key={`${child.href}-${cIdx}`}
                                                    href={child.href}
                                                    onClick={() => setIsMobileMenuOpen(false)}
                                                    className="block px-3 py-1.5 text-xs text-slate-500 hover:text-emerald-600"
                                                >
                                                    {child.label}
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </nav>

                    <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
                        {headerConfig.showSocialIcons !== false ? (
                            <SocialLinksRow links={socialLinks} variant="header" />
                        ) : <div />}

                        <Link
                            href={headerConfig.ctaUrl || "/contact"}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="sm:hidden flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2 rounded-full text-xs font-medium shadow"
                        >
                            <span>{headerConfig.ctaText || 'Join Us'}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                </div>
            )}
        </header>
    );
}
