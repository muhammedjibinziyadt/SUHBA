import { SignJWT, jwtVerify } from 'jose';

export const ADMIN_COOKIE_NAME = 'admin_token';
export const PORTAL_COOKIE_NAME = 'suhba_session';

export type UserRole =
    | 'admin'
    | 'magazine_admin'
    | 'chief_editor'
    | 'editor'
    | 'media_manager'
    | 'content_manager';

export const COMMITTEE_ROLES: UserRole[] = [
    'admin',
    'magazine_admin',
    'chief_editor',
    'editor',
    'media_manager',
    'content_manager',
];

export type PermissionKey =
    | 'articles'
    | 'issues'
    | 'publish'
    | 'categories'
    | 'authors'
    | 'dars'
    | 'media'
    | 'site_content'
    | 'settings'
    | 'users'
    | 'audit'
    | 'analytics';

export const ALL_PERMISSIONS: PermissionKey[] = [
    'articles',
    'issues',
    'publish',
    'categories',
    'authors',
    'dars',
    'media',
    'site_content',
    'settings',
    'users',
    'audit',
    'analytics',
];

export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, PermissionKey[]> = {
    admin: ALL_PERMISSIONS,
    magazine_admin: ['articles', 'issues', 'publish', 'categories', 'authors', 'media', 'analytics', 'audit'],
    chief_editor: ['articles', 'issues', 'publish', 'categories', 'authors', 'media', 'analytics', 'audit'],
    editor: ['articles', 'issues', 'categories', 'authors', 'media', 'analytics'],
    media_manager: ['media'],
    content_manager: ['articles', 'categories', 'authors'],
};

export interface SessionPayload {
    sub: string;
    role: UserRole;
    name: string;
    username?: string;
    tv?: number;
    permissions?: PermissionKey[];
}

function getJwtSecretBytes(): Uint8Array {
    const secret = process.env.AUTH_SECRET || process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('AUTH_SECRET (or JWT_SECRET) environment variable is not configured');
    }
    return new TextEncoder().encode(secret);
}

export async function signAdminToken(): Promise<string> {
    return signSessionToken({
        sub: 'env-admin',
        role: 'admin',
        name: process.env.ADMIN_NAME || 'Super Admin',
        username: (process.env.ADMIN_USERNAME || 'admin').toLowerCase(),
        tv: 0,
        permissions: ALL_PERMISSIONS,
    });
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
    return new SignJWT({
        sub: payload.sub,
        role: payload.role,
        name: payload.name,
        username: payload.username || '',
        tv: typeof payload.tv === 'number' ? payload.tv : 0,
        permissions: Array.isArray(payload.permissions) ? payload.permissions : [],
    })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('12h')
        .sign(getJwtSecretBytes());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
    try {
        const verified = await jwtVerify(token, getJwtSecretBytes());
        const role = verified.payload.role as UserRole | undefined;
        if (!role || !COMMITTEE_ROLES.includes(role)) {
            return null;
        }
        const rawPerms = Array.isArray(verified.payload.permissions)
            ? (verified.payload.permissions.filter((p): p is PermissionKey =>
                  ALL_PERMISSIONS.includes(p as PermissionKey)
              ))
            : [];
        return {
            sub: typeof verified.payload.sub === 'string' ? verified.payload.sub : '',
            role,
            name: typeof verified.payload.name === 'string' ? verified.payload.name : 'Committee Member',
            username: typeof verified.payload.username === 'string' ? verified.payload.username : undefined,
            tv: typeof verified.payload.tv === 'number' ? verified.payload.tv : 0,
            permissions: rawPerms.length > 0 ? rawPerms : DEFAULT_ROLE_PERMISSIONS[role],
        };
    } catch {
        return null;
    }
}

export async function verifyAdminToken(token: string): Promise<boolean> {
    const session = await verifySessionToken(token);
    return session?.role === 'admin';
}
