import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Category } from '@/lib/models';
import { requireRole } from '@/lib/auth';
import { cleanString, isValidObjectId } from '@/lib/validation';
import { recordAuditLog } from '@/lib/audit';
import { invalidateCachePrefixes } from '@/lib/server-cache';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await requireRole(['admin', 'chief_editor', 'editor']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid category ID' }, { status: 400 });
        }

        const body = await req.json();
        const update: Record<string, unknown> = {};
        if (body?.name !== undefined) update.name = cleanString(body.name, 80);
        if (body?.nameMl !== undefined) update.nameMl = cleanString(body.nameMl, 100);
        if (body?.nameAr !== undefined) update.nameAr = cleanString(body.nameAr, 100);
        if (body?.description !== undefined) update.description = cleanString(body.description, 300);
        if (body?.order !== undefined && Number.isFinite(Number(body.order))) update.order = Number(body.order);
        if (typeof body?.isActive === 'boolean') update.isActive = body.isActive;

        await dbConnect();
        const updated = await Category.findByIdAndUpdate(id, update, { new: true });
        if (!updated) {
            return NextResponse.json({ success: false, error: 'Category not found' }, { status: 404 });
        }

        await recordAuditLog({
            session,
            action: 'category_updated',
            targetType: 'Category',
            targetId: id,
            details: updated.nameMl || updated.name,
        });

        invalidateCachePrefixes(['mag:']);
        return NextResponse.json({ success: true, data: updated });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to update category' }, { status: 500 });
    }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await requireRole(['admin', 'chief_editor']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid category ID' }, { status: 400 });
        }

        await dbConnect();
        const deleted = await Category.findByIdAndDelete(id);
        if (!deleted) {
            return NextResponse.json({ success: false, error: 'Category not found' }, { status: 404 });
        }

        await recordAuditLog({
            session,
            action: 'category_deleted',
            targetType: 'Category',
            targetId: id,
            details: deleted.nameMl || deleted.name,
        });

        invalidateCachePrefixes(['mag:']);
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to delete category' }, { status: 500 });
    }
}
