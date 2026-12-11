import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import dbConnect from '@/lib/db';
import { User } from '@/lib/models';
import { verifyPassword } from '@/lib/password';
import { PORTAL_COOKIE_NAME, signSessionToken, type UserRole } from '@/lib/jwt';
import { cleanString } from '@/lib/validation';

export async function POST(req: Request) {
    if (!process.env.AUTH_SECRET && !process.env.JWT_SECRET) {
        return NextResponse.json(
            { success: false, error: 'Authentication secret is not configured' },
            { status: 500 }
        );
    }

    try {
        const body = await req.json();
        const identifier = cleanString(body?.username, 120).toLowerCase();
        const password = typeof body?.password === 'string' ? body.password : '';

        if (!identifier || !password) {
            return NextResponse.json(
                { success: false, error: 'Username/email and password are required' },
                { status: 400 }
            );
        }

        await dbConnect();
        const user = await User.findOne({
            $or: [{ username: identifier }, { email: identifier }],
        }).lean();

        if (!user || !verifyPassword(password, user.passwordHash)) {
            return NextResponse.json({ success: false, error: 'Invalid credentials' }, { status: 401 });
        }

        if (user.status === 'pending') {
            return NextResponse.json(
                { success: false, error: 'Your account is awaiting approval from your Dars Coordinator or Admin' },
                { status: 403 }
            );
        }

        if (user.status === 'suspended') {
            return NextResponse.json(
                { success: false, error: 'Your account has been suspended' },
                { status: 403 }
            );
        }

        const role = user.role as UserRole;
        const token = await signSessionToken({
            sub: String(user._id),
            role,
            name: user.name,
            darsId: user.darsId ? String(user.darsId) : undefined,
        });

        const cookieStore = await cookies();
        cookieStore.set(PORTAL_COOKIE_NAME, token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 60 * 60 * 24,
            path: '/',
        });

        return NextResponse.json({
            success: true,
            data: {
                id: String(user._id),
                name: user.name,
                role,
                darsId: user.darsId ? String(user.darsId) : undefined,
            },
        });
    } catch (error) {
        console.error('Portal login error:', error);
        return NextResponse.json({ success: false, error: 'Login failed' }, { status: 500 });
    }
}
