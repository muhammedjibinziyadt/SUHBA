import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Article, Issue, IssueRevision } from '@/lib/models';
import { requireRole } from '@/lib/auth';
import { cleanString, isValidObjectId, sanitizeUrl } from '@/lib/validation';
import { createNotification } from '@/lib/notifications';
import { recordAuditLog } from '@/lib/audit';
import { invalidateCachePrefixes } from '@/lib/server-cache';

const ALLOWED_ISSUE_STATUSES = new Set([
    'draft',
    'in_preparation',
    'editorial_review',
    'ready_to_publish',
    'scheduled',
    'published',
    'archived',
]);

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await requireRole(['admin', 'chief_editor', 'editor']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid issue ID' }, { status: 400 });
        }

        await dbConnect();
        const existing = await Issue.findById(id);
        if (!existing) {
            return NextResponse.json({ success: false, error: 'Issue not found' }, { status: 404 });
        }

        const body = await req.json();
        const wasPublished = existing.status === 'published';

        if (body?.title !== undefined) {
            const title = cleanString(body.title, 180);
            if (!title) return NextResponse.json({ success: false, error: 'Title is required' }, { status: 400 });
            existing.title = title;
        }
        if (body?.issueNumber !== undefined) {
            const issueNumber = Number(body.issueNumber);
            if (!Number.isInteger(issueNumber) || issueNumber < 1) {
                return NextResponse.json({ success: false, error: 'Invalid issueNumber' }, { status: 400 });
            }
            existing.issueNumber = issueNumber;
        }
        if (body?.volume !== undefined) {
            const volume = Number(body.volume);
            if (Number.isInteger(volume) && volume >= 1) existing.volume = volume;
        }
        if (body?.month !== undefined) existing.month = cleanString(body.month, 40);
        if (body?.year !== undefined && Number(body.year) >= 1985) existing.year = Number(body.year);
        if (body?.description !== undefined) existing.description = cleanString(body.description, 1500);
        if (body?.editorsNote !== undefined) existing.editorsNote = cleanString(body.editorsNote, 3000);
        if (body?.layoutTemplate !== undefined) existing.layoutTemplate = cleanString(body.layoutTemplate, 40) || 'classic';
        if (body?.scheduledAt !== undefined) {
            existing.scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : undefined;
        }

        if (body?.coverImage !== undefined) {
            const coverCheck = sanitizeUrl(body.coverImage, true);
            if (!coverCheck.valid) return NextResponse.json({ success: false, error: 'Invalid coverImage' }, { status: 400 });
            existing.coverImage = coverCheck.value;
        }
        if (body?.pdfUrl !== undefined) {
            const pdfCheck = sanitizeUrl(body.pdfUrl, true);
            if (!pdfCheck.valid) return NextResponse.json({ success: false, error: 'Invalid pdfUrl' }, { status: 400 });
            existing.pdfUrl = pdfCheck.value;
        }
        if (Array.isArray(body?.articleIds)) {
            existing.articleIds = body.articleIds.filter(
                (aid: unknown): aid is string => typeof aid === 'string' && isValidObjectId(aid)
            );
        }
        if (Array.isArray(body?.sections)) {
            existing.sections = body.sections;
        }
        if (Array.isArray(body?.pages)) {
            existing.pages = body.pages;
        }

        if (body?.status && ALLOWED_ISSUE_STATUSES.has(body.status)) {
            if (body.status === 'published' && !['admin', 'chief_editor'].includes(session.role)) {
                return NextResponse.json(
                    { success: false, error: 'Only Chief Editor or Admin can publish an issue.' },
                    { status: 403 }
                );
            }
            existing.status = body.status;
            if (body.status === 'published') {
                existing.publishedAt = existing.publishedAt || new Date();
                existing.currentRevisionNumber = (Number(existing.currentRevisionNumber) || 0) + 1;
            }
        }

        await existing.save();

        if (existing.articleIds.length > 0) {
            const articleUpdate: Record<string, unknown> = { issueId: existing._id };
            if (existing.status === 'published') {
                articleUpdate.status = 'published';
                articleUpdate.publishedAt = existing.publishedAt || new Date();
            }
            await Article.updateMany(
                { _id: { $in: existing.articleIds }, status: { $in: ['approved', 'scheduled', 'published'] } },
                articleUpdate
            );
        }

        if (existing.status === 'published') {
            await IssueRevision.create({
                issueId: existing._id,
                revisionNumber: existing.currentRevisionNumber || 1,
                snapshot: existing.toObject(),
                publishedById: session.sub,
                publishedByName: session.name,
                note: wasPublished ? 'Issue revision updated' : 'Initial publication',
                publishedAt: new Date(),
            });
        }

        if (!wasPublished && existing.status === 'published') {
            await createNotification({
                targetRole: 'student',
                title: 'Issue Published',
                message: `Issue #${existing.issueNumber}: ${existing.title} is now published.`,
                link: `/magazine/issues/${existing.slug}`,
            });
        }

        await recordAuditLog({
            session,
            action: 'issue_updated',
            targetType: 'Issue',
            targetId: id,
            details: `${existing.title} (${existing.status})`,
        });

        invalidateCachePrefixes(['mag:', 'pub:dars']);
        return NextResponse.json({ success: true, data: existing });
    } catch (error) {
        console.error('Update issue error:', error);
        return NextResponse.json({ success: false, error: 'Failed to update issue' }, { status: 500 });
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
            return NextResponse.json({ success: false, error: 'Invalid issue ID' }, { status: 400 });
        }

        await dbConnect();
        const deleted = await Issue.findByIdAndDelete(id);
        if (!deleted) {
            return NextResponse.json({ success: false, error: 'Issue not found' }, { status: 404 });
        }

        await Article.updateMany({ issueId: id }, { $unset: { issueId: '' } });
        await recordAuditLog({
            session,
            action: 'issue_deleted',
            targetType: 'Issue',
            targetId: id,
            details: deleted.title,
        });

        invalidateCachePrefixes(['mag:', 'pub:dars']);
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to delete issue' }, { status: 500 });
    }
}
