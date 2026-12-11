import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Article } from '@/lib/models';
import { getSession } from '@/lib/auth';
import {
    cleanString,
    estimateReadTimeMinutes,
    isValidObjectId,
    sanitizeUrl,
} from '@/lib/validation';
import { createNotification } from '@/lib/notifications';

const EDITORIAL_STATUSES = new Set([
    'draft',
    'submitted',
    'coordinator_approved',
    'in_review',
    'revision_requested',
    'approved',
    'published',
    'rejected',
]);

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid article ID' }, { status: 400 });
        }

        await dbConnect();
        const existing = await Article.findById(id);
        if (!existing) {
            return NextResponse.json({ success: false, error: 'Article not found' }, { status: 404 });
        }

        const isOwner = isValidObjectId(session.sub) && String(existing.authorId || '') === session.sub;
        const isDarsCoordinator =
            session.role === 'coordinator' &&
            Boolean(session.darsId) &&
            String(existing.darsId || '') === session.darsId;
        const isEditorial = session.role === 'editor' || session.role === 'admin';

        if (!isOwner && !isDarsCoordinator && !isEditorial) {
            return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }

        const body = await req.json();
        const previousStatus = existing.status;

        // Content edits allowed for owner (while editable) or editorial/admin
        if (isEditorial || (isOwner && ['draft', 'revision_requested'].includes(existing.status))) {
            if (body?.title !== undefined) {
                const title = cleanString(body.title, 200);
                if (!title) return NextResponse.json({ success: false, error: 'Title cannot be empty' }, { status: 400 });
                existing.title = title;
            }
            if (body?.content !== undefined) {
                const content = cleanString(body.content, 50000);
                if (!content) return NextResponse.json({ success: false, error: 'Content cannot be empty' }, { status: 400 });
                existing.content = content;
                existing.readTimeMinutes = estimateReadTimeMinutes(content);
            }
            if (body?.excerpt !== undefined) existing.excerpt = cleanString(body.excerpt, 400);
            if (body?.category !== undefined) existing.category = cleanString(body.category, 60) || 'General';
            if (['ml', 'en', 'ar'].includes(body?.language)) existing.language = body.language;
            if (body?.coverImage !== undefined) {
                const coverCheck = sanitizeUrl(body.coverImage, true);
                if (!coverCheck.valid) return NextResponse.json({ success: false, error: 'Invalid coverImage URL' }, { status: 400 });
                existing.coverImage = coverCheck.value;
            }
        }

        if (isEditorial && body?.issueId !== undefined) {
            if (body.issueId && !isValidObjectId(body.issueId)) {
                return NextResponse.json({ success: false, error: 'Invalid issueId' }, { status: 400 });
            }
            existing.issueId = body.issueId || undefined;
        }

        // Status transitions
        const nextStatus = cleanString(body?.status, 40);
        if (nextStatus && nextStatus !== existing.status) {
            if (!EDITORIAL_STATUSES.has(nextStatus)) {
                return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 });
            }

            if (isEditorial) {
                existing.status = nextStatus;
            } else if (isDarsCoordinator && ['coordinator_approved', 'revision_requested', 'rejected'].includes(nextStatus)) {
                existing.status = nextStatus;
            } else if (isOwner && ['draft', 'submitted'].includes(nextStatus) && ['draft', 'revision_requested'].includes(existing.status)) {
                existing.status = nextStatus;
            } else {
                return NextResponse.json({ success: false, error: 'Status transition not allowed for your role' }, { status: 403 });
            }

            if (existing.status === 'published' && !existing.publishedAt) {
                existing.publishedAt = new Date();
            }

            const reviewNote = cleanString(body?.reviewNote, 600);
            if (reviewNote || isDarsCoordinator || isEditorial) {
                existing.reviewNotes.push({
                    reviewerId: session.sub,
                    reviewerName: session.name,
                    role: session.role,
                    action: nextStatus,
                    note: reviewNote,
                    createdAt: new Date(),
                });
            }
        }

        existing.updatedAt = new Date();
        await existing.save();

        // Dispatch notifications on meaningful workflow transitions
        if (previousStatus !== existing.status) {
            if (existing.status === 'coordinator_approved') {
                await createNotification({
                    targetRole: 'editor',
                    title: 'Article Forwarded by Coordinator',
                    message: `"${existing.title}" was approved by ${session.name} for editorial review.`,
                    link: '/editorial',
                });
            }
            if (existing.authorId && ['revision_requested', 'approved', 'published', 'rejected'].includes(existing.status)) {
                await createNotification({
                    recipientId: String(existing.authorId),
                    title: `Article ${existing.status.replace('_', ' ')}`,
                    message: `Your article "${existing.title}" is now marked as ${existing.status.replace('_', ' ')}.`,
                    link: existing.status === 'published' ? `/read/${existing.slug}` : '/student',
                });
            }
        }

        return NextResponse.json({ success: true, data: existing });
    } catch (error) {
        console.error('Error updating article:', error);
        return NextResponse.json({ success: false, error: 'Failed to update article' }, { status: 500 });
    }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid article ID' }, { status: 400 });
        }

        await dbConnect();
        const existing = await Article.findById(id);
        if (!existing) {
            return NextResponse.json({ success: false, error: 'Article not found' }, { status: 404 });
        }

        const isOwnerDraft =
            isValidObjectId(session.sub) &&
            String(existing.authorId || '') === session.sub &&
            existing.status === 'draft';

        if (!isOwnerDraft && !['admin', 'editor'].includes(session.role)) {
            return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }

        await existing.deleteOne();
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to delete article' }, { status: 500 });
    }
}
