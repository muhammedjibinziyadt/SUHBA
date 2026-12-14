'use client'

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { cn } from '@/app/lib/utils';
import { DATA } from '@/data/links';
import { ArrowRight, Menu, X } from 'lucide-react';
import { ModeToggle } from '@/components/mode-toggle';
import { useAnnouncement } from '@/lib/providers/announcement-provider';
import { isPortalPath } from '@/lib/portal-routes';

export default function Header() {
    const [isScrolled, setIsScrolled] = useState(false);
    const pathname = usePathname();
    const { isVisible, height } = useAnnouncement();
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

    if (isAdminRoute) return null;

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
                    <div className="relative w-8 h-8 md:w-10 md:h-10 overflow-hidden rounded-full bg-white p-1 border border-emerald-500/20 group-hover:border-emerald-500/50 transition-colors">
                        <Image
                            src="/logo.png"
                            alt="SUHBA Logo"
                            width={40}
                            height={40}
                            className="object-contain w-full h-full"
                        />
                    </div>
                    <span className="font-poppins font-bold text-lg md:text-xl text-slate-900 dark:text-white tracking-tight group-hover:text-emerald-600 transition-colors">
                        SUHBA
                    </span>
                </Link>

                <nav className="hidden md:flex items-center gap-1">
                    {DATA.navbar.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            prefetch={true}
                            className={cn(
                                "px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
                                pathname === item.href
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                            )}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="flex items-center gap-3">
                    <div className="hidden lg:flex items-center gap-1 pr-3 border-r border-slate-200 dark:border-slate-700 mr-2">
                        {Object.values(DATA.contact.social).filter((s) => s.navbar).map((social) => (
                            <a
                                key={social.name}
                                href={social.url}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={social.name}
                                className="p-2 text-slate-500 hover:text-emerald-600 transition-colors"
                            >
                                <social.icon className="w-4 h-4" />
                            </a>
                        ))}
                    </div>

                    <Link href="/contact" prefetch={true} className="hidden sm:flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-2.5 rounded-full text-sm font-medium hover:scale-105 transition-transform shadow-lg hover:shadow-xl">
                        <span>Join Us</span>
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
                        {DATA.navbar.map((item) => {
                            const Icon = item.icon;
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.href}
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
                                    <Icon className="w-4 h-4" />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-1">
                            {Object.values(DATA.contact.social).filter((s) => s.navbar).map((social) => (
                                <a
                                    key={social.name}
                                    href={social.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={social.name}
                                    className="p-2 text-slate-500 hover:text-emerald-600 transition-colors"
                                >
                                    <social.icon className="w-4 h-4" />
                                </a>
                            ))}
                        </div>

                        <Link
                            href="/contact"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="sm:hidden flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2 rounded-full text-xs font-medium shadow"
                        >
                            <span>Join Us</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                </div>
            )}
        </header>
    );
}
