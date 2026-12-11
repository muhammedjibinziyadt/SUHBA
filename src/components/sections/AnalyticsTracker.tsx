'use client';

import { useEffect } from 'react';

interface AnalyticsTrackerProps {
    eventType: 'article_view' | 'issue_view';
    targetId: string;
}

export default function AnalyticsTracker({ eventType, targetId }: AnalyticsTrackerProps) {
    useEffect(() => {
        if (!targetId) return;
        fetch('/api/analytics', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ eventType, targetId }),
        }).catch(() => {
            // Non-blocking analytics call
        });
    }, [eventType, targetId]);

    return null;
}
