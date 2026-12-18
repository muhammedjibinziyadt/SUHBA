import { cookies } from 'next/headers';
import mongoose from 'mongoose';
import dbConnect from '@/lib/db';
import { User } from '@/lib/models';
import {
    ADMIN_COOKIE_NAME,
    ALL_PERMISSIONS,
    COMMITTEE_ROLES,
    DEFAULT_ROLE_PERMISSIONS,
    type PermissionKey,
    type SessionPayload,
    type UserRole,
    verifySessionToken,
} from '@/lib/jwt';

function resolvePermissions(role: UserRole, custom?: unknown): PermissionKey[] {
    if (role === 'admin') return ALL_PERMISSIONS;
    if (Array.isArray(custom) && custom.length > 0) {
        const valid = custom.filter((p): p is PermissionKey =>
            ALL_PERMISSIONS.includes(p as PermissionKey)
        );
        if (valid.length > 0) return valid;
    }
    return DEFAULT_ROLE_PERMISSIONS[role];
}

export async function getSession(): Promise<SessionPayload | null> {
    const cookieStore = await cookies();
    const adminToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (!adminToken) return null;

    const tokenSession = await verifySessionToken(adminToken);
    if (!tokenSession) return null;

    // Special fallback ONLY for env-bootstrapped admin without DB document
    if (tokenSession.sub === 'env-admin' && tokenSession.role === 'admin') {
        return {
            ...tokenSession,
            permissions: ALL_PERMISSIONS,
        };
    }

    if (!mongoose.isValidObjectId(tokenSession.sub)) {
        return null;
    }

    try {
        await dbConnect();
        const user = await User.findById(tokenSession.sub)
            .select('name username role status tokenVersion permissions')
            .lean();

        if (!user || user.status !== 'active') {
            return null;
        }

        const role = user.role as UserRole;
        if (!COMMITTEE_ROLES.includes(role)) {
            return null;
        }

        const dbTokenVersion = Number(user.tokenVersion || 0);
        const jwtTokenVersion = Number(tokenSession.tv || 0);
        if (dbTokenVersion !== jwtTokenVersion) {
            return null;
        }

        return {
            sub: String(user._id),
            role,
            name: String(user.name || tokenSession.name),
            username: String(user.username || tokenSession.username || ''),
            tv: dbTokenVersion,
            permissions: resolvePermissions(role, user.permissions),
        };
    } catch {
        return null;
    }
}

export function hasPermission(session: SessionPayload | null, permission: PermissionKey): boolean {
    if (!session) return false;
    if (session.role === 'admin') return true;
    const perms = session.permissions?.length
        ? session.permissions
        : DEFAULT_ROLE_PERMISSIONS[session.role] || [];
    return perms.includes(permission);
}

export async function verifyAuth(): Promise<boolean> {
    const session = await getSession();
    return Boolean(session && COMMITTEE_ROLES.includes(session.role));
}

export async function requireRole(allowedRoles: UserRole[]): Promise<SessionPayload | null> {
    const session = await getSession();
    if (!session) return null;
    if (!allowedRoles.includes(session.role)) return null;
    return session;
}

export async function requireCommitteePermission(
    permission: PermissionKey
): Promise<SessionPayload | null> {
    const session = await getSession();
    if (!session) return null;
    if (!hasPermission(session, permission)) return null;
    return session;
}

export async function authorizeSuperAdmin(): Promise<
    | { session: SessionPayload; errorStatus: null }
    | { session: null; errorStatus: 401 | 403 }
> {
    const session = await getSession();
    if (!session) return { session: null, errorStatus: 401 };
    if (session.role !== 'admin') return { session: null, errorStatus: 403 };
    return { session, errorStatus: null };
}
