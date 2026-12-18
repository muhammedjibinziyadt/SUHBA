import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import { SitePage } from '@/lib/models';
import { authorizeSuperAdmin } from '@/lib/auth';
import { cleanString, isValidObjectId, sanitizeUrl } from '@/lib/validation';
import { recordAuditLog } from '@/lib/audit';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const auth = await authorizeSuperAdmin();
    if (!auth.session) {
        return NextResponse.json(
            { success: false, error: auth.errorStatus === 401 ? 'Unauthorized' : 'Forbidden' },
            { status: auth.errorStatus }
        );
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid page ID' }, { status: 400 });
        }

        const body = await req.json();
        await dbConnect();
        const existing = await SitePage.findById(id);
        if (!existing) {
            return NextResponse.json({ success: false, error: 'Page not found' }, { status: 404 });
        }

        if (body?.title !== undefined) {
            const title = cleanString(body.title, 160);
            if (!title) return NextResponse.json({ success: false, error: 'Title is required' }, { status: 400 });
            existing.title = title;
        }
        if (body?.slug !== undefined && existing.pageType !== 'builtin') {
            const nextSlug = cleanString(body.slug, 100).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
            if (nextSlug && nextSlug !== existing.slug) {
                const dup = await SitePage.findOne({ slug: nextSlug, _id: { $ne: id } }).lean();
                if (dup) return NextResponse.json({ success: false, error: 'Slug already exists' }, { status: 409 });
                existing.slug = nextSlug;
            }
        }
        if (typeof body?.contentHtml === 'string') existing.contentHtml = body.contentHtml.slice(0, 120000);
        if (body?.featuredImage !== undefined) {
            const imgCheck = sanitizeUrl(body.featuredImage, true);
            if (!imgCheck.valid) return NextResponse.json({ success: false, error: 'Invalid image URL' }, { status: 400 });
            existing.featuredImage = imgCheck.value;
        }
        if (body?.seoTitle !== undefined) existing.seoTitle = cleanString(body.seoTitle, 160);
        if (body?.metaDescription !== undefined) existing.metaDescription = cleanString(body.metaDescription, 320);
        if (typeof body?.isVisible === 'boolean') existing.isVisible = body.isVisible;
        if (body?.status === 'draft' || body?.status === 'published') existing.status = body.status;
        existing.updatedAt = new Date();

        await existing.save();

        await recordAuditLog({
            session: auth.session,
            action: 'page_updated',
            targetType: 'SitePage',
            targetId: id,
            details: `${existing.title} (${existing.status})`,
        });

        revalidatePath(`/pages/${existing.slug}`);
        revalidatePath(`/${existing.slug}`);
        revalidatePath('/');
        return NextResponse.json({ success: true, data: existing });
    } catch (error) {
        console.error('Error updating page:', error);
        return NextResponse.json({ success: false, error: 'Failed to update page' }, { status: 500 });
    }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    const auth = await authorizeSuperAdmin();
    if (!auth.session) {
        return NextResponse.json(
            { success: false, error: auth.errorStatus === 401 ? 'Unauthorized' : 'Forbidden' },
            { status: auth.errorStatus }
        );
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid page ID' }, { status: 400 });
        }

        await dbConnect();
        const existing = await SitePage.findById(id);
        if (!existing) {
            return NextResponse.json({ success: false, error: 'Page not found' }, { status: 404 });
        }
        if (existing.pageType === 'builtin') {
            return NextResponse.json({ success: false, error: 'Built-in pages cannot be deleted; hide or set to draft instead.' }, { status: 400 });
        }

        await existing.deleteOne();
        await recordAuditLog({
            session: auth.session,
            action: 'page_deleted',
            targetType: 'SitePage',
            targetId: id,
            details: existing.title,
        });

        revalidatePath(`/pages/${existing.slug}`);
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to delete page' }, { status: 500 });
    }
}
