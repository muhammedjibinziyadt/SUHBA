import { NextResponse } from 'next/server';
import { getSession, hasPermission } from '@/lib/auth';
import dbConnect from '@/lib/db';
import { Banner } from '@/lib/models';
import { cleanString, isValidObjectId, sanitizeUrl } from '@/lib/validation';
import { invalidateCachePrefixes } from '@/lib/server-cache';

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await getSession();
    if (!session || (!hasPermission(session, 'site_content') && !hasPermission(session, 'media'))) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid banner ID' }, { status: 400 });
        }

        await dbConnect();
        const deleted = await Banner.findByIdAndDelete(id);

        if (!deleted) {
            return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
        }

        invalidateCachePrefixes(['pub:home:banners', 'api:banners']);
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed' }, { status: 500 });
    }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await getSession();
    if (!session || (!hasPermission(session, 'site_content') && !hasPermission(session, 'media'))) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid banner ID' }, { status: 400 });
        }

        await dbConnect();
        const body = await req.json();
        const update: Record<string, unknown> = {};

        if (body?.imageUrl !== undefined) {
            const imageCheck = sanitizeUrl(body.imageUrl, false);
            if (!imageCheck.valid || !imageCheck.value) {
                return NextResponse.json({ success: false, error: 'Invalid imageUrl' }, { status: 400 });
            }
            update.imageUrl = imageCheck.value;
        }
        if (body?.link !== undefined) {
            const linkCheck = sanitizeUrl(body.link, true);
            if (!linkCheck.valid) {
                return NextResponse.json({ success: false, error: 'Invalid link URL' }, { status: 400 });
            }
            update.link = linkCheck.value;
        }
        if (body?.title !== undefined) {
            update.title = cleanString(body.title, 200);
        }
        if (typeof body?.isActive === 'boolean') {
            update.isActive = body.isActive;
        }

        const updated = await Banner.findByIdAndUpdate(id, update, { new: true });

        if (!updated) {
            return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
        }

        invalidateCachePrefixes(['pub:home:banners', 'api:banners']);
        return NextResponse.json({ success: true, data: updated });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed' }, { status: 500 });
    }
}
