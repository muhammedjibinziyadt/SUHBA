import { SignJWT, jwtVerify } from 'jose';

export const ADMIN_COOKIE_NAME = 'admin_token';

function getJwtSecretBytes(): Uint8Array {
    const secret = process.env.AUTH_SECRET || process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('AUTH_SECRET (or JWT_SECRET) environment variable is not configured');
    }
    return new TextEncoder().encode(secret);
}

export async function signAdminToken(): Promise<string> {
    return new SignJWT({ role: 'admin' })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('24h')
        .sign(getJwtSecretBytes());
}

export async function verifyAdminToken(token: string): Promise<boolean> {
    try {
        const verified = await jwtVerify(token, getJwtSecretBytes());
        return verified.payload.role === 'admin';
    } catch {
        return false;
    }
}
