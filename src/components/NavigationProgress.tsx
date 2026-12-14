'use client';

import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export default function NavigationProgress() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const query = searchParams.toString();
    const currentRoute = query ? `${pathname}?${query}` : pathname;
    const [pendingRoute, setPendingRoute] = useState<string | null>(null);

    const isNavigating = Boolean(pendingRoute && pendingRoute !== currentRoute);

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
                return;
            }
            const anchor = (e.target as HTMLElement | null)?.closest('a');
            if (!anchor) return;
            if (anchor.target && anchor.target !== '_self') return;
            if (anchor.hasAttribute('download')) return;

            const href = anchor.getAttribute('href');
            if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
                return;
            }

            try {
                const targetUrl = new URL(anchor.href, window.location.href);
                if (targetUrl.origin !== window.location.origin) return;
                const currentFull = `${window.location.pathname}${window.location.search}`;
                const nextFull = `${targetUrl.pathname}${targetUrl.search}`;
                if (currentFull === nextFull) return;
                setPendingRoute(nextFull);
            } catch {
                // Ignore invalid URL
            }
        };

        document.addEventListener('click', handleClick, true);
        return () => document.removeEventListener('click', handleClick, true);
    }, []);

    if (!isNavigating) return null;

    return (
        <div
            aria-hidden="true"
            className="fixed top-0 left-0 right-0 h-[2px] z-[9999] pointer-events-none overflow-hidden bg-emerald-500/20"
        >
            <div className="h-full w-2/3 bg-emerald-500 animate-pulse rounded-r-full" />
        </div>
    );
}
