import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Dars, User } from '@/lib/models';
import { requireRole } from '@/lib/auth';
import { hashPassword } from '@/lib/password';
import { cleanString, isValidObjectId } from '@/lib/validation';
import type { UserRole } from '@/lib/jwt';

const ALLOWED_ROLES = new Set<UserRole>(['admin', 'chief_editor', 'editor', 'coordinator', 'student', 'reader']);

export async function GET(req: Request) {
    const session = await requireRole(['admin', 'chief_editor', 'coordinator']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await dbConnect();
        const query: Record<string, unknown> = {};
        const { searchParams } = new URL(req.url);
        const roleFilter = cleanString(searchParams.get('role'), 30);

        if (session.role === 'coordinator') {
            if (!session.darsId) {
                return NextResponse.json({ success: true, data: [] });
            }
            query.role = 'student';
            query.darsId = session.darsId;
        } else if (roleFilter && ALLOWED_ROLES.has(roleFilter as UserRole)) {
            query.role = roleFilter;
        }

        const users = await User.find(query)
            .select('-passwordHash')
            .populate('darsId', 'name place')
            .sort({ createdAt: -1 })
            .lean();

        return NextResponse.json({ success: true, data: users });
    } catch (error) {
        console.error('Error fetching users:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch users' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await requireRole(['admin', 'coordinator']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const name = cleanString(body?.name, 120);
        const username = cleanString(body?.username, 60).toLowerCase();
        const email = cleanString(body?.email, 160).toLowerCase();
        const password = typeof body?.password === 'string' ? body.password : '';
        const requestedRole = (cleanString(body?.role, 30) || 'student') as UserRole;

        if (!name || !username || password.length < 6) {
            return NextResponse.json(
                { success: false, error: 'Name, username, and password (min 6 chars) are required' },
                { status: 400 }
            );
        }

        if (!/^[a-z0-9_.-]{3,30}$/.test(username)) {
            return NextResponse.json(
                { success: false, error: 'Username must be 3-30 characters (letters, numbers, ., _, -)' },
                { status: 400 }
            );
        }

        const role: UserRole = session.role === 'coordinator' ? 'student' : requestedRole;
        if (!ALLOWED_ROLES.has(role)) {
            return NextResponse.json({ success: false, error: 'Invalid role' }, { status: 400 });
        }

        const darsId = session.role === 'coordinator' ? session.darsId || '' : cleanString(body?.darsId, 60);
        if ((role === 'student' || role === 'coordinator') && (!darsId || !isValidObjectId(darsId))) {
            return NextResponse.json(
                { success: false, error: 'Valid darsId is required for student or coordinator' },
                { status: 400 }
            );
        }

        await dbConnect();
        if (darsId) {
            const darsExists = await Dars.findById(darsId).lean();
            if (!darsExists) {
                return NextResponse.json({ success: false, error: 'Dars not found' }, { status: 404 });
            }
        }

        const existing = await User.findOne({ username }).lean();
        if (existing) {
            return NextResponse.json({ success: false, error: 'Username already exists' }, { status: 409 });
        }

        const created = await User.create({
            name,
            username,
            email: email || undefined,
            passwordHash: hashPassword(password),
            role,
            darsId: darsId || undefined,
            status: 'active',
            createdAt: new Date(),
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
                    darsId: created.darsId,
                    status: created.status,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Error creating user:', error);
        return NextResponse.json({ success: false, error: 'Failed to create user' }, { status: 400 });
    }
}
