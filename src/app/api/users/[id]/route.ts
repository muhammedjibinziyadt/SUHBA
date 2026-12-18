import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { User } from '@/lib/models';
import { requireRole } from '@/lib/auth';
import { cleanString, isValidObjectId } from '@/lib/validation';
import { hashPassword } from '@/lib/password';
import { recordAuditLog } from '@/lib/audit';
import {
    ALL_PERMISSIONS,
    COMMITTEE_ROLES,
    DEFAULT_ROLE_PERMISSIONS,
    type PermissionKey,
    type UserRole,
} from '@/lib/jwt';

const ALLOWED_STATUSES = new Set(['active', 'suspended']);
const ALLOWED_ROLES = new Set<UserRole>(COMMITTEE_ROLES);

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await requireRole(['admin']);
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

        const body = await req.json();
        const auditDetails: string[] = [];
        let shouldRevokeSessions = Boolean(body?.revokeSessions);

        if (body?.name !== undefined) {
            const name = cleanString(body.name, 120);
            if (!name) return NextResponse.json({ success: false, error: 'Name is required' }, { status: 400 });
            existing.name = name;
        }
        if (body?.email !== undefined) {
            existing.email = cleanString(body.email, 160).toLowerCase() || undefined;
        }
        if (body?.role !== undefined) {
            const nextRole = cleanString(body.role, 30) as UserRole;
            if (!ALLOWED_ROLES.has(nextRole)) {
                return NextResponse.json({ success: false, error: 'Invalid committee role' }, { status: 400 });
            }
            if (id === session.sub && nextRole !== 'admin') {
                return NextResponse.json(
                    { success: false, error: 'Super Admin cannot demote their own active account' },
                    { status: 400 }
                );
            }
            if (existing.role !== nextRole) {
                existing.role = nextRole;
                existing.permissions = DEFAULT_ROLE_PERMISSIONS[nextRole];
                shouldRevokeSessions = true;
                auditDetails.push(`role->${nextRole}`);
            }
        }
        if (Array.isArray(body?.permissions)) {
            const validPerms = body.permissions.filter((p: unknown): p is PermissionKey =>
                ALL_PERMISSIONS.includes(p as PermissionKey)
            );
            existing.permissions = existing.role === 'admin' ? ALL_PERMISSIONS : validPerms;
            shouldRevokeSessions = true;
            auditDetails.push(`permissions updated (${existing.permissions.length})`);
        }
        if (body?.status !== undefined) {
            const status = cleanString(body.status, 30);
            if (!ALLOWED_STATUSES.has(status)) {
                return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 });
            }
            if (id === session.sub && status === 'suspended') {
                return NextResponse.json(
                    { success: false, error: 'Cannot disable your own active account' },
                    { status: 400 }
                );
            }
            if (existing.status !== status) {
                existing.status = status;
                if (status === 'suspended') shouldRevokeSessions = true;
                auditDetails.push(`status->${status}`);
            }
        }
        if (typeof body?.password === 'string' && body.password.trim().length > 0) {
            if (body.password.length < 8) {
                return NextResponse.json(
                    { success: false, error: 'Password must be at least 8 characters' },
                    { status: 400 }
                );
            }
            existing.passwordHash = hashPassword(body.password);
            shouldRevokeSessions = true;
            auditDetails.push('password reset');
        }

        if (shouldRevokeSessions) {
            existing.tokenVersion = (Number(existing.tokenVersion) || 0) + 1;
            auditDetails.push(`sessions revoked (v${existing.tokenVersion})`);
        }

        existing.updatedAt = new Date();
        await existing.save();

        await recordAuditLog({
            session,
            action: body?.revokeSessions
                ? 'user_sessions_revoked'
                : body?.password
                ? 'user_password_reset'
                : body?.permissions || body?.role
                ? 'user_permissions_updated'
                : 'user_updated',
            targetType: 'User',
            targetId: id,
            details: `${existing.username}: ${auditDetails.join(', ') || 'profile updated'}`,
        });

        return NextResponse.json({
            success: true,
            data: {
                _id: existing._id,
                name: existing.name,
                username: existing.username,
                email: existing.email,
                role: existing.role,
                permissions: existing.permissions,
                tokenVersion: existing.tokenVersion,
                status: existing.status,
            },
        });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to update committee user' }, { status: 500 });
    }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await requireRole(['admin']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid user ID' }, { status: 400 });
        }
        if (id === session.sub) {
            return NextResponse.json({ success: false, error: 'Cannot delete your own account' }, { status: 400 });
        }

        await dbConnect();
        const existing = await User.findById(id);
        if (!existing) {
            return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
        }

        await existing.deleteOne();
        await recordAuditLog({
            session,
            action: 'user_deleted',
            targetType: 'User',
            targetId: id,
            details: `${existing.username} (${existing.role})`,
        });

        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to delete user' }, { status: 500 });
    }
}
