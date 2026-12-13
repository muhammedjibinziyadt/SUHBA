import { SignJWT, jwtVerify } from 'jose';

export const ADMIN_COOKIE_NAME = 'admin_token';
export const PORTAL_COOKIE_NAME = 'suhba_session';

export type UserRole =
    | 'admin'
    | 'chief_editor'
    | 'editor'
    | 'coordinator'
    | 'student'
    | 'reader';

const ALL_ROLES: UserRole[] = [
    'admin',
    'chief_editor',
    'editor',
    'coordinator',
    'student',
    'reader',
];

export interface SessionPayload {
    sub: string;
    role: UserRole;
    name: string;
    darsId?: string;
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
        sub: 'admin',
        role: 'admin',
        name: process.env.ADMIN_NAME || 'Administrator',
    });
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
    return new SignJWT({
        sub: payload.sub,
        role: payload.role,
        name: payload.name,
        darsId: payload.darsId || '',
    })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('24h')
        .sign(getJwtSecretBytes());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
    try {
        const verified = await jwtVerify(token, getJwtSecretBytes());
        const role = verified.payload.role as UserRole | undefined;
        if (!role || !ALL_ROLES.includes(role)) {
            return null;
        }
        return {
            sub: typeof verified.payload.sub === 'string' ? verified.payload.sub : '',
            role,
            name: typeof verified.payload.name === 'string' ? verified.payload.name : 'User',
            darsId:
                typeof verified.payload.darsId === 'string' && verified.payload.darsId
                    ? verified.payload.darsId
                    : undefined,
        };
    } catch {
        return null;
    }
}

export async function verifyAdminToken(token: string): Promise<boolean> {
    const session = await verifySessionToken(token);
    return session?.role === 'admin';
}
