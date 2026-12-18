'use client';

import React, { useState } from 'react';
import {
    Check,
    Copy,
    Facebook,
    Globe,
    Instagram,
    Mail,
    MessageCircle,
    Send,
    Share2,
    Youtube,
} from 'lucide-react';
import type { SocialLinkItem } from '@/lib/site-settings';
import { cn } from '@/app/lib/utils';

export function getSocialPlatformIcon(platform: string, className = 'w-4 h-4') {
    switch (platform.trim().toLowerCase()) {
        case 'instagram':
            return <Instagram className={className} />;
        case 'youtube':
            return <Youtube className={className} />;
        case 'facebook':
            return <Facebook className={className} />;
        case 'whatsapp':
            return <MessageCircle className={className} />;
        case 'telegram':
            return <Send className={className} />;
        case 'website':
            return <Globe className={className} />;
        default:
            return <Share2 className={className} />;
    }
}

interface SocialLinksRowProps {
    links: SocialLinkItem[];
    variant?: 'header' | 'footer' | 'contact';
    className?: string;
}

export function SocialLinksRow({ links, variant = 'header', className }: SocialLinksRowProps) {
    const enabledLinks = links.filter((item) => item.enabled !== false);

    return (
        <div className={cn('flex items-center', variant === 'contact' ? 'gap-4' : variant === 'footer' ? 'gap-2.5' : 'gap-1', className)}>
            {enabledLinks.map((social) => {
                const iconSize = variant === 'contact' ? 'w-5 h-5' : 'w-4 h-4';
                const icon = getSocialPlatformIcon(social.platform, iconSize);
                const hasUrl = Boolean(social.url && social.url.trim());

                const baseStyle =
                    variant === 'header'
                        ? 'p-2 text-slate-500 transition-colors'
                        : variant === 'footer'
                        ? 'w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center transition-colors'
                        : 'w-12 h-12 rounded-full border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 transition-all duration-300';

                const activeStyle =
                    variant === 'header'
                        ? 'hover:text-emerald-600'
                        : variant === 'footer'
                        ? 'hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600'
                        : 'hover:bg-emerald-600 hover:border-emerald-600 hover:text-white';

                if (!hasUrl) {
                    return (
                        <span
                            key={`${social.platform}-${social.label}`}
                            role="img"
                            aria-label={`${social.label} (ഉടൻ വരുന്നു)`}
                            title={`${social.label} (ഉടൻ വരുന്നു)`}
                            className={cn(baseStyle, 'opacity-50 cursor-default')}
                        >
                            {icon}
                        </span>
                    );
                }

                return (
                    <a
                        key={`${social.platform}-${social.label}`}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.label}
                        title={social.label}
                        className={cn(baseStyle, activeStyle)}
                    >
                        {icon}
                    </a>
                );
            })}
        </div>
    );
}

interface CopyableEmailBadgeProps {
    email: string;
    compact?: boolean;
    className?: string;
}

export function CopyableEmailBadge({ email, compact = false, className }: CopyableEmailBadgeProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(email);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            // Clipboard fallback ignored if blocked by browser policy
        }
    };

    return (
        <div className={cn('inline-flex items-center gap-2', className)}>
            <a
                href={`mailto:${email}`}
                className={cn(
                    'inline-flex items-center gap-1.5 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors',
                    compact ? 'text-xs text-slate-600 dark:text-slate-300' : 'text-slate-600 dark:text-slate-400 font-medium'
                )}
            >
                <Mail className={compact ? 'w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400' : 'w-4 h-4 text-emerald-600 dark:text-emerald-400'} />
                <span>{email}</span>
            </a>
            <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy email address"
                title={copied ? 'Copied!' : 'Copy email'}
                className={cn(
                    'inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-emerald-600 hover:border-emerald-500/40 transition-colors cursor-pointer',
                    compact ? 'px-1.5 py-0.5 text-[11px]' : 'px-2 py-1 text-xs'
                )}
            >
                {copied ? (
                    <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Copied</span>
                    </>
                ) : (
                    <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                    </>
                )}
            </button>
        </div>
    );
}
