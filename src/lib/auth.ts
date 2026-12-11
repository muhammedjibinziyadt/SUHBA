import { cookies } from 'next/headers';
import {
    ADMIN_COOKIE_NAME,
    PORTAL_COOKIE_NAME,
    type SessionPayload,
    type UserRole,
    verifySessionToken,
} from '@/lib/jwt';

export async function getSession(): Promise<SessionPayload | null> {
    const cookieStore = await cookies();
    const portalToken = cookieStore.get(PORTAL_COOKIE_NAME)?.value;
    if (portalToken) {
        const session = await verifySessionToken(portalToken);
        if (session) return session;
    }

    const adminToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (adminToken) {
        const session = await verifySessionToken(adminToken);
        if (session) return session;
    }

    return null;
}

export async function verifyAuth(): Promise<boolean> {
    const session = await getSession();
    return session?.role === 'admin';
}

export async function requireRole(allowedRoles: UserRole[]): Promise<SessionPayload | null> {
    const session = await getSession();
    if (!session) return null;
    if (!allowedRoles.includes(session.role)) return null;
    return session;
}
