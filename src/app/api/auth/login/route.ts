import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import dbConnect from '@/lib/db';
import { User } from '@/lib/models';
import { hashPassword, verifyPassword } from '@/lib/password';
import { ensureProvisionedAdminAccounts } from '@/lib/provision-admins';
import {
    ADMIN_COOKIE_NAME,
    ALL_PERMISSIONS,
    COMMITTEE_ROLES,
    DEFAULT_ROLE_PERMISSIONS,
    PORTAL_COOKIE_NAME,
    type PermissionKey,
    signSessionToken,
    type UserRole,
} from '@/lib/jwt';
import { checkRateLimit } from '@/lib/rate-limit';
import { cleanString } from '@/lib/validation';
import { recordAuditLog } from '@/lib/audit';

function safeStringCompare(a: string, b: string): boolean {
    const digestA = crypto.createHash('sha256').update(a).digest();
    const digestB = crypto.createHash('sha256').update(b).digest();
    return crypto.timingSafeEqual(digestA, digestB);
}

function getClientIp(req: Request): string {
    const forwarded = req.headers.get('x-forwarded-for') || '';
    const first = forwarded.split(',')[0]?.trim();
    return first || req.headers.get('x-real-ip') || 'unknown';
}

export async function POST(req: Request) {
    const authSecret = process.env.AUTH_SECRET || process.env.JWT_SECRET;
    if (!authSecret) {
        return NextResponse.json(
            { success: false, error: 'Server authentication is not configured' },
            { status: 500 }
        );
    }

    const ip = getClientIp(req);
    const rate = await checkRateLimit(`committee_login:${ip}`, 10, 15 * 60_000);
    if (!rate.allowed) {
        return NextResponse.json(
            { success: false, error: 'Too many login attempts. Please try again later.' },
            { status: 429 }
        );
    }

    try {
        const body = await req.json();
        const identifier = cleanString(body?.username, 120).toLowerCase();
        const password = typeof body?.password === 'string' ? body.password : '';

        if (!identifier || !password) {
            return NextResponse.json(
                { success: false, error: 'Username and password are required' },
                { status: 400 }
            );
        }

        await dbConnect();
        await ensureProvisionedAdminAccounts();

        const portal = body?.portal === 'main' || body?.portal === 'magazine' ? body.portal : null;

        let user = await User.findOne({
            $or: [{ username: identifier }, { email: identifier }],
        });

        const envAdminUsername = (process.env.MAIN_ADMIN_USERNAME || process.env.ADMIN_USERNAME || '').trim().toLowerCase();
        const envAdminPassword = process.env.MAIN_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || '';
        const envAdminName = process.env.ADMIN_NAME?.trim() || 'Super Admin';
        const envAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || '';

        // Fallback bootstrap if needed
        if (
            !user &&
            envAdminUsername &&
            envAdminPassword &&
            identifier === envAdminUsername &&
            safeStringCompare(password, envAdminPassword)
        ) {
            user = await User.create({
                name: envAdminName,
                username: envAdminUsername,
                email: envAdminEmail || undefined,
                passwordHash: hashPassword(envAdminPassword),
                role: 'admin',
                permissions: ALL_PERMISSIONS,
                tokenVersion: 0,
                status: 'active',
                createdAt: new Date(),
                updatedAt: new Date(),
            });
        }

        if (!user || !verifyPassword(password, user.passwordHash)) {
            return NextResponse.json(
                { success: false, error: 'Invalid username or password' },
                { status: 401 }
            );
        }

        if (user.status !== 'active') {
            return NextResponse.json(
                { success: false, error: 'This committee account has been disabled' },
                { status: 403 }
            );
        }

        const role = user.role as UserRole;
        if (!COMMITTEE_ROLES.includes(role)) {
            return NextResponse.json(
                { success: false, error: 'Only authorized editorial committee accounts may sign in' },
                { status: 403 }
            );
        }

        if (portal === 'main' && role !== 'admin') {
            return NextResponse.json(
                { success: false, error: 'Main Admin portal is restricted to Super Admin. Use /admin/magazine for Editorial Committee login.' },
                { status: 403 }
            );
        }

        if (portal === 'magazine' && role === 'admin') {
            return NextResponse.json(
                { success: false, error: 'Please use /admin/login for Main Super Admin login.' },
                { status: 403 }
            );
        }

        user.lastLoginAt = new Date();
        await user.save();

        const effectivePermissions: PermissionKey[] =
            role === 'admin'
                ? ALL_PERMISSIONS
                : Array.isArray(user.permissions) && user.permissions.length > 0
                ? (user.permissions.filter((p: string): p is PermissionKey =>
                      ALL_PERMISSIONS.includes(p as PermissionKey)
                  ))
                : DEFAULT_ROLE_PERMISSIONS[role];

        const sessionPayload = {
            sub: String(user._id),
            role,
            name: user.name,
            username: user.username,
            tv: Number(user.tokenVersion || 0),
            permissions: effectivePermissions,
        };

        const token = await signSessionToken(sessionPayload);
        const cookieStore = await cookies();
        cookieStore.delete(PORTAL_COOKIE_NAME);
        cookieStore.set(ADMIN_COOKIE_NAME, token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 60 * 60 * 12,
            path: '/',
        });

        await recordAuditLog({
            session: sessionPayload,
            action: 'committee_login',
            targetType: 'User',
            targetId: String(user._id),
            details: `${user.username} (${role}) signed in`,
        });

        return NextResponse.json({
            success: true,
            data: {
                id: String(user._id),
                name: user.name,
                username: user.username,
                role,
                permissions: effectivePermissions,
                redirectTo: role === 'admin' ? '/admin/dashboard' : '/admin/magazine/dashboard',
            },
        });
    } catch (error) {
        console.error('Committee login error:', error);
        return NextResponse.json({ success: false, error: 'Login failed' }, { status: 500 });
    }
}
