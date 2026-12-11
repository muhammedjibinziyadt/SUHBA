import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { User } from '@/lib/models';
import { requireRole } from '@/lib/auth';
import { cleanString, isValidObjectId } from '@/lib/validation';
import { hashPassword } from '@/lib/password';
import { createNotification } from '@/lib/notifications';

const ALLOWED_STATUSES = new Set(['pending', 'active', 'suspended']);

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await requireRole(['admin', 'coordinator']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid user ID' }, { status: 400 });
        }

        await dbConnect();
        const existing = await User.findById(id);
        if (!existing) {
            return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
        }

        if (session.role === 'coordinator') {
            if (existing.role !== 'student' || String(existing.darsId || '') !== (session.darsId || '')) {
                return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
            }
        }

        const body = await req.json();
        const previousStatus = existing.status;

        if (body?.name !== undefined) {
            const name = cleanString(body.name, 120);
            if (!name) return NextResponse.json({ success: false, error: 'Name is required' }, { status: 400 });
            existing.name = name;
        }
        if (body?.email !== undefined) {
            existing.email = cleanString(body.email, 160).toLowerCase() || undefined;
        }
        if (body?.status !== undefined) {
            const status = cleanString(body.status, 30);
            if (!ALLOWED_STATUSES.has(status)) {
                return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 });
            }
            existing.status = status;
        }
        if (typeof body?.password === 'string' && body.password.length >= 6) {
            existing.passwordHash = hashPassword(body.password);
        }
        if (session.role === 'admin' && body?.darsId !== undefined) {
            if (body.darsId && !isValidObjectId(body.darsId)) {
                return NextResponse.json({ success: false, error: 'Invalid darsId' }, { status: 400 });
            }
            existing.darsId = body.darsId || undefined;
        }

        await existing.save();

        if (previousStatus === 'pending' && existing.status === 'active') {
            await createNotification({
                recipientId: String(existing._id),
                title: 'Account Approved',
                message: 'Your SUHBA portal account has been approved. You can now submit articles.',
                link: '/student',
            });
        }

        return NextResponse.json({
            success: true,
            data: {
                _id: existing._id,
                name: existing.name,
                username: existing.username,
                email: existing.email,
                role: existing.role,
                darsId: existing.darsId,
                status: existing.status,
            },
        });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to update user' }, { status: 500 });
    }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await requireRole(['admin', 'coordinator']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid user ID' }, { status: 400 });
        }

        await dbConnect();
        const existing = await User.findById(id);
        if (!existing) {
            return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
        }

        if (session.role === 'coordinator') {
            if (existing.role !== 'student' || String(existing.darsId || '') !== (session.darsId || '')) {
                return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
            }
        }

        await existing.deleteOne();
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to delete user' }, { status: 500 });
    }
}
