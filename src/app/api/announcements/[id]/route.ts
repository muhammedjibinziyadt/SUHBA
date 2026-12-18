import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { authorizeSuperAdmin } from '@/lib/auth';
import dbConnect from '@/lib/db';
import { Announcement } from '@/lib/models';
import { cleanString, isValidObjectId, sanitizeUrl } from '@/lib/validation';
import { invalidateCachePrefixes } from '@/lib/server-cache';

export async function DELETE(
    _req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const auth = await authorizeSuperAdmin();
    if (!auth.session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: auth.errorStatus });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid announcement ID' }, { status: 400 });
        }

        await dbConnect();
        const deleted = await Announcement.findByIdAndDelete(id);

        if (!deleted) {
            return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
        }

        invalidateCachePrefixes(['pub:announcements', 'api:announcements']);
        revalidatePath('/', 'layout');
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
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: auth.errorStatus });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid announcement ID' }, { status: 400 });
        }

        await dbConnect();
        const body = await req.json();
        const update: Record<string, unknown> = {};

        if (body?.text !== undefined) {
            const text = cleanString(body.text, 500);
            if (!text) {
                return NextResponse.json({ success: false, error: 'Text cannot be empty' }, { status: 400 });
            }
            update.text = text;
        }
        if (body?.link !== undefined) {
            const linkCheck = sanitizeUrl(body.link, true);
            if (!linkCheck.valid) {
                return NextResponse.json({ success: false, error: 'Invalid link URL' }, { status: 400 });
            }
            update.link = linkCheck.value;
        }
        if (body?.label !== undefined) {
            update.label = cleanString(body.label, 30) || 'New';
        }
        if (typeof body?.isActive === 'boolean') {
            update.isActive = body.isActive;
        }
        if (typeof body?.priority === 'number' && Number.isFinite(body.priority)) {
            update.priority = body.priority;
        }

        const updated = await Announcement.findByIdAndUpdate(id, update, { new: true });

        if (!updated) {
            return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
        }

        invalidateCachePrefixes(['pub:announcements', 'api:announcements']);
        revalidatePath('/', 'layout');
        return NextResponse.json({ success: true, data: updated });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed' }, { status: 500 });
    }
}
