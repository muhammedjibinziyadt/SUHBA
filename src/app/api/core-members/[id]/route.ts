import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { authorizeSuperAdmin } from '@/lib/auth';
import dbConnect from '@/lib/db';
import { CoreMember } from '@/lib/models';
import { cleanString, isValidObjectId, sanitizeUrl } from '@/lib/validation';
import { invalidateCachePrefixes } from '@/lib/server-cache';
import { recordAuditLog } from '@/lib/audit';

const ALLOWED_CATEGORIES = new Set(['leadership', 'secretaries', 'coordinators']);

export async function DELETE(
    _req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const auth = await authorizeSuperAdmin();
    if (!auth.session) {
        return NextResponse.json(
            { success: false, error: auth.errorStatus === 401 ? 'Unauthorized' : 'Forbidden: Super Admin access required' },
            { status: auth.errorStatus }
        );
    }
    const session = auth.session;

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid member ID' }, { status: 400 });
        }

        await dbConnect();
        const deleted = await CoreMember.findByIdAndDelete(id);

        if (!deleted) {
            return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
        }

        await recordAuditLog({
            session,
            action: 'core_member_deleted',
            targetType: 'CoreMember',
            targetId: id,
            details: deleted.name,
        });
        invalidateCachePrefixes(['pub:core:members']);
        revalidatePath('/core');
        revalidatePath('/');
        return NextResponse.json({ success: true, data: {} });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed' }, { status: 500 });
    }
}

export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const auth = await authorizeSuperAdmin();
    if (!auth.session) {
        return NextResponse.json(
            { success: false, error: auth.errorStatus === 401 ? 'Unauthorized' : 'Forbidden: Super Admin access required' },
            { status: auth.errorStatus }
        );
    }
    const session = auth.session;

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid member ID' }, { status: 400 });
        }

        await dbConnect();
        const body = await req.json();
        const update: Record<string, unknown> = {};

        if (body?.name !== undefined) {
            const name = cleanString(body.name, 120);
            if (!name) return NextResponse.json({ success: false, error: 'Name is required' }, { status: 400 });
            update.name = name;
        }
        if (body?.role !== undefined) {
            const role = cleanString(body.role, 120);
            if (!role) return NextResponse.json({ success: false, error: 'Role is required' }, { status: 400 });
            update.role = role;
        }
        if (body?.category !== undefined) {
            const category = cleanString(body.category, 40);
            if (!ALLOWED_CATEGORIES.has(category)) {
                return NextResponse.json({ success: false, error: 'Invalid category' }, { status: 400 });
            }
            update.category = category;
        }
        if (body?.image !== undefined) {
            const imageCheck = sanitizeUrl(body.image, true);
            if (!imageCheck.valid) {
                return NextResponse.json({ success: false, error: 'Invalid image URL' }, { status: 400 });
            }
            update.image = imageCheck.value;
        }
        if (body?.department !== undefined) update.department = cleanString(body.department, 120);
        if (body?.year !== undefined) update.year = cleanString(body.year, 60);
        if (body?.bio !== undefined) update.bio = cleanString(body.bio, 1000);
        if (body?.location !== undefined) update.location = cleanString(body.location, 120);
        if (body?.phone !== undefined) update.phone = cleanString(body.phone, 30);
        if (body?.color !== undefined) update.color = cleanString(body.color, 80) || 'from-blue-500 to-indigo-600';
        if (Array.isArray(body?.responsibilities)) {
            update.responsibilities = body.responsibilities.map((item: unknown) => cleanString(item, 120)).filter(Boolean);
        }
        if (typeof body?.priority === 'number' && Number.isFinite(body.priority)) {
            update.priority = body.priority;
        }
        if (typeof body?.isActive === 'boolean') {
            update.isActive = body.isActive;
        }

        const updated = await CoreMember.findByIdAndUpdate(id, update, { new: true });

        if (!updated) {
            return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
        }

        await recordAuditLog({
            session,
            action: 'core_member_updated',
            targetType: 'CoreMember',
            targetId: id,
            details: updated.name,
        });
        invalidateCachePrefixes(['pub:core:members']);
        revalidatePath('/core');
        revalidatePath('/');
        return NextResponse.json({ success: true, data: updated });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed' }, { status: 500 });
    }
}
