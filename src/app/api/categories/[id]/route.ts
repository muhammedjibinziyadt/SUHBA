import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import { Article, Category } from '@/lib/models';
import { requireCommitteePermission } from '@/lib/auth';
import { cleanString, isValidObjectId, sanitizeUrl } from '@/lib/validation';
import { recordAuditLog } from '@/lib/audit';
import { invalidateCachePrefixes } from '@/lib/server-cache';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await requireCommitteePermission('categories');
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid category ID' }, { status: 400 });
        }

        const body = await req.json();
        const update: Record<string, unknown> = { updatedAt: new Date() };
        if (body?.name !== undefined) update.name = cleanString(body.name, 80);
        if (body?.nameMl !== undefined) update.nameMl = cleanString(body.nameMl, 100);
        if (body?.nameAr !== undefined) update.nameAr = cleanString(body.nameAr, 100);
        if (body?.description !== undefined) update.description = cleanString(body.description, 300);
        if (body?.icon !== undefined) update.icon = cleanString(body.icon, 40);
        if (body?.thumbnail !== undefined) {
            const thumbCheck = sanitizeUrl(body.thumbnail, true);
            if (!thumbCheck.valid) {
                return NextResponse.json({ success: false, error: 'Invalid thumbnail URL' }, { status: 400 });
            }
            update.thumbnail = thumbCheck.value;
        }
        if (body?.order !== undefined && Number.isFinite(Number(body.order))) update.order = Number(body.order);
        if (typeof body?.isActive === 'boolean') update.isActive = body.isActive;

        await dbConnect();
        const updated = await Category.findByIdAndUpdate(id, update, { new: true });
        if (!updated) {
            return NextResponse.json({ success: false, error: 'Category not found' }, { status: 404 });
        }

        // Sync category display name on articles whose primary categoryId matches
        if (body?.name !== undefined || body?.nameMl !== undefined) {
            await Article.updateMany(
                { categoryId: id },
                { $set: { category: updated.nameMl || updated.name || 'General' } }
            );
        }

        await recordAuditLog({
            session,
            action: 'category_updated',
            targetType: 'Category',
            targetId: id,
            details: updated.nameMl || updated.name,
        });

        invalidateCachePrefixes(['mag:']);
        revalidatePath('/magazine');
        revalidatePath('/magazine/categories');
        return NextResponse.json({ success: true, data: updated });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to update category' }, { status: 500 });
    }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await requireCommitteePermission('categories');
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid category ID' }, { status: 400 });
        }

        await dbConnect();
        const existing = await Category.findById(id);
        if (!existing) {
            return NextResponse.json({ success: false, error: 'Category not found' }, { status: 404 });
        }

        // Safely detach this category from assigned articles before removing it
        await Promise.all([
            Article.updateMany(
                { categoryId: id },
                { $unset: { categoryId: '' }, $set: { category: 'General' } }
            ),
            Article.updateMany(
                { additionalCategoryIds: id },
                { $pull: { additionalCategoryIds: id } }
            ),
        ]);

        await existing.deleteOne();

        await recordAuditLog({
            session,
            action: 'category_deleted',
            targetType: 'Category',
            targetId: id,
            details: existing.nameMl || existing.name,
        });

        invalidateCachePrefixes(['mag:']);
        revalidatePath('/magazine');
        revalidatePath('/magazine/categories');
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to delete category' }, { status: 500 });
    }
}
