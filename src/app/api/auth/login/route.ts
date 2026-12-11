import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ADMIN_COOKIE_NAME, signAdminToken } from '@/lib/jwt';

function safeStringCompare(a: string, b: string): boolean {
    const digestA = crypto.createHash('sha256').update(a).digest();
    const digestB = crypto.createHash('sha256').update(b).digest();
    return crypto.timingSafeEqual(digestA, digestB);
}

export async function POST(req: Request) {
    const adminPassword = process.env.ADMIN_PASSWORD;
    const authSecret = process.env.AUTH_SECRET || process.env.JWT_SECRET;

    if (!adminPassword || !authSecret) {
        console.error('Missing ADMIN_PASSWORD or AUTH_SECRET environment variable');
        return NextResponse.json(
            { success: false, error: 'Server authentication is not configured' },
            { status: 500 }
        );
    }

    try {
        const body = await req.json();
        const password = typeof body?.password === 'string' ? body.password : '';

        if (!password || !safeStringCompare(password, adminPassword)) {
            return NextResponse.json({ success: false, error: 'Invalid password' }, { status: 401 });
        }

        const token = await signAdminToken();
        const cookieStore = await cookies();
        cookieStore.set(ADMIN_COOKIE_NAME, token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 60 * 60 * 24,
            path: '/',
        });

        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ success: false, error: 'Login failed' }, { status: 500 });
    }
}
