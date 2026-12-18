import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import { Author } from '@/lib/models';
import { requireCommitteePermission } from '@/lib/auth';
import { cleanString, isValidObjectId, sanitizeUrl } from '@/lib/validation';
import { recordAuditLog } from '@/lib/audit';
import { invalidateCachePrefixes } from '@/lib/server-cache';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await requireCommitteePermission('authors');
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid author ID' }, { status: 400 });
        }

        const body = await req.json();
        const update: Record<string, unknown> = {};
        if (body?.name !== undefined) {
            const name = cleanString(body.name, 120);
            if (!name) return NextResponse.json({ success: false, error: 'Name required' }, { status: 400 });
            update.name = name;
        }
        if (body?.bio !== undefined) update.bio = cleanString(body.bio, 1000);
        if (body?.designation !== undefined) update.designation = cleanString(body.designation, 120);
        if (body?.photo !== undefined) {
            const photoCheck = sanitizeUrl(body.photo, true);
            if (!photoCheck.valid) return NextResponse.json({ success: false, error: 'Invalid photo URL' }, { status: 400 });
            update.photo = photoCheck.value;
        }
        if (body?.darsId !== undefined) {
            const darsId = cleanString(body.darsId, 60);
            if (darsId && !isValidObjectId(darsId)) {
                return NextResponse.json({ success: false, error: 'Invalid darsId' }, { status: 400 });
            }
            update.darsId = darsId || null;
        }
        if (typeof body?.isFeatured === 'boolean') update.isFeatured = body.isFeatured;
        if (typeof body?.isActive === 'boolean') update.isActive = body.isActive;

        await dbConnect();
        const updated = await Author.findByIdAndUpdate(id, update, { new: true });
        if (!updated) {
            return NextResponse.json({ success: false, error: 'Author not found' }, { status: 404 });
        }

        await recordAuditLog({
            session,
            action: 'author_updated',
            targetType: 'Author',
            targetId: id,
            details: updated.name,
        });

        invalidateCachePrefixes(['mag:']);
        revalidatePath('/magazine');
        revalidatePath('/magazine/authors');
        return NextResponse.json({ success: true, data: updated });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to update author' }, { status: 500 });
    }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await requireCommitteePermission('authors');
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid author ID' }, { status: 400 });
        }

        await dbConnect();
        const deleted = await Author.findByIdAndDelete(id);
        if (!deleted) {
            return NextResponse.json({ success: false, error: 'Author not found' }, { status: 404 });
        }

        await recordAuditLog({
            session,
            action: 'author_deleted',
            targetType: 'Author',
            targetId: id,
            details: deleted.name,
        });

        invalidateCachePrefixes(['mag:']);
        revalidatePath('/magazine');
        revalidatePath('/magazine/authors');
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to delete author' }, { status: 500 });
    }
}
