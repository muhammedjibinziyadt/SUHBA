import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { User } from '@/lib/models';
import { requireRole } from '@/lib/auth';
import { hashPassword } from '@/lib/password';
import { cleanString } from '@/lib/validation';
import { recordAuditLog } from '@/lib/audit';
import {
    ALL_PERMISSIONS,
    COMMITTEE_ROLES,
    DEFAULT_ROLE_PERMISSIONS,
    type PermissionKey,
    type UserRole,
} from '@/lib/jwt';

const ALLOWED_ROLES = new Set<UserRole>(COMMITTEE_ROLES);

export async function GET(req: Request) {
    const session = await requireRole(['admin']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await dbConnect();
        const query: Record<string, unknown> = {};
        const { searchParams } = new URL(req.url);
        const roleFilter = cleanString(searchParams.get('role'), 30);

        if (roleFilter && ALLOWED_ROLES.has(roleFilter as UserRole)) {
            query.role = roleFilter;
        }

        const users = await User.find(query)
            .select('-passwordHash')
            .sort({ createdAt: -1 })
            .lean();

        return NextResponse.json({ success: true, data: users });
    } catch (error) {
        console.error('Error fetching committee users:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch users' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await requireRole(['admin']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const name = cleanString(body?.name, 120);
        const username = cleanString(body?.username, 60).toLowerCase();
        const email = cleanString(body?.email, 160).toLowerCase();
        const password = typeof body?.password === 'string' ? body.password : '';
        const role = (cleanString(body?.role, 30) || 'editor') as UserRole;

        if (!name || !username || password.length < 8) {
            return NextResponse.json(
                { success: false, error: 'Name, username, and strong password (min 8 chars) are required' },
                { status: 400 }
            );
        }

        if (!/^[a-z0-9_.-]{3,30}$/.test(username)) {
            return NextResponse.json(
                { success: false, error: 'Username must be 3-30 characters (letters, numbers, ., _, -)' },
                { status: 400 }
            );
        }

        if (!ALLOWED_ROLES.has(role)) {
            return NextResponse.json({ success: false, error: 'Invalid committee role' }, { status: 400 });
        }

        const customPermissions = Array.isArray(body?.permissions)
            ? body.permissions.filter((p: unknown): p is PermissionKey =>
                  ALL_PERMISSIONS.includes(p as PermissionKey)
              )
            : [];
        const permissions =
            role === 'admin'
                ? ALL_PERMISSIONS
                : customPermissions.length > 0
                ? customPermissions
                : DEFAULT_ROLE_PERMISSIONS[role];

        await dbConnect();

        const existing = await User.findOne({ username }).lean();
        if (existing) {
            return NextResponse.json({ success: false, error: 'Username already exists' }, { status: 409 });
        }

        const now = new Date();
        const created = await User.create({
            name,
            username,
            email: email || undefined,
            passwordHash: hashPassword(password),
            role,
            permissions,
            tokenVersion: 0,
            status: 'active',
            createdAt: now,
            updatedAt: now,
        });

        await recordAuditLog({
            session,
            action: 'committee_user_created',
            targetType: 'User',
            targetId: String(created._id),
            details: `${created.username} (${created.role})`,
        });

        return NextResponse.json(
            {
                success: true,
                data: {
                    _id: created._id,
                    name: created.name,
                    username: created.username,
                    email: created.email,
                    role: created.role,
                    permissions: created.permissions,
                    status: created.status,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Error creating committee user:', error);
        return NextResponse.json({ success: false, error: 'Failed to create committee user' }, { status: 400 });
    }
}
