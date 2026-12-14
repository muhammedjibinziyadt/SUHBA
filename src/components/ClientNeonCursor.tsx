'use client';

import dynamic from 'next/dynamic';

const NeonCursor = dynamic(() => import('./NeonCursor'), { ssr: false });

export default function ClientNeonCursor() {
    return <NeonCursor />;
}

