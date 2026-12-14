import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Article, ArticleVersion } from '@/lib/models';
import { getSession } from '@/lib/auth';
import {
    cleanString,
    estimateReadTimeMinutes,
    isValidObjectId,
    sanitizeUrl,
} from '@/lib/validation';
import { createNotification } from '@/lib/notifications';
import { recordAuditLog } from '@/lib/audit';
import { invalidateCachePrefixes } from '@/lib/server-cache';

const EDITORIAL_STATUSES = new Set([
    'draft',
    'submitted',
    'coordinator_approved',
    'under_review',
    'in_review',
    'revision_requested',
    'revision_required',
    'resubmitted',
    'approved',
    'scheduled',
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
        const isEditorial = ['admin', 'chief_editor', 'editor'].includes(session.role);
        const canPublishArticle = ['admin', 'chief_editor'].includes(session.role);

        if (!isOwner && !isDarsCoordinator && !isEditorial) {
            return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }

        const body = await req.json();
        const previousStatus = existing.status;
        const isEditableStatus = ['draft', 'revision_requested', 'revision_required'].includes(
            existing.status
        );
        let contentMutated = false;

        // Content edits allowed for editorial, owner (while editable), or Dars coordinator (when submitting revisions)
        if (isEditorial || ((isOwner || isDarsCoordinator) && isEditableStatus)) {
            if (body?.title !== undefined) {
                const title = cleanString(body.title, 220);
                if (!title) return NextResponse.json({ success: false, error: 'Title cannot be empty' }, { status: 400 });
                if (title !== existing.title) contentMutated = true;
                existing.title = title;
            }
            if (body?.subtitle !== undefined) {
                existing.subtitle = cleanString(body.subtitle, 280);
            }
            if (body?.content !== undefined) {
                const content = cleanString(body.content, 60000);
                if (!content) return NextResponse.json({ success: false, error: 'Content cannot be empty' }, { status: 400 });
                if (content !== existing.content) contentMutated = true;
                existing.content = content;
                existing.readTimeMinutes = estimateReadTimeMinutes(content);
            }
            if (typeof body?.contentHtml === 'string') {
                if (body.contentHtml !== existing.contentHtml) contentMutated = true;
                existing.contentHtml = body.contentHtml.slice(0, 80000);
            }
            if (body?.excerpt !== undefined) existing.excerpt = cleanString(body.excerpt, 400);
            if (body?.category !== undefined) existing.category = cleanString(body.category, 80) || 'General';
            if (body?.categoryId !== undefined) {
                existing.categoryId =
                    body.categoryId && isValidObjectId(body.categoryId) ? body.categoryId : undefined;
            }
            if (['ml', 'en', 'ar'].includes(body?.language)) existing.language = body.language;
            if (body?.coverImage !== undefined) {
                const coverCheck = sanitizeUrl(body.coverImage, true);
                if (!coverCheck.valid) return NextResponse.json({ success: false, error: 'Invalid coverImage URL' }, { status: 400 });
                existing.coverImage = coverCheck.value;
            }
            if (body?.documentUrl !== undefined) {
                const docCheck = sanitizeUrl(body.documentUrl, true);
                if (!docCheck.valid) return NextResponse.json({ success: false, error: 'Invalid documentUrl' }, { status: 400 });
                if (docCheck.value !== existing.documentUrl) contentMutated = true;
                existing.documentUrl = docCheck.value;
            }
            if (body?.documentType !== undefined) {
                existing.documentType = ['docx', 'pdf'].includes(body.documentType) ? body.documentType : '';
            }
            if (Array.isArray(body?.references)) {
                existing.references = body.references
                    .map((r: unknown) => cleanString(r, 300))
                    .filter(Boolean);
            }
        }

        if (isEditorial) {
            if (body?.issueId !== undefined) {
                if (body.issueId && !isValidObjectId(body.issueId)) {
                    return NextResponse.json({ success: false, error: 'Invalid issueId' }, { status: 400 });
                }
                existing.issueId = body.issueId || undefined;
            }
            if (typeof body?.isFeatured === 'boolean') existing.isFeatured = body.isFeatured;
            if (body?.seoTitle !== undefined) existing.seoTitle = cleanString(body.seoTitle, 160);
            if (body?.metaDescription !== undefined) existing.metaDescription = cleanString(body.metaDescription, 320);
            if (body?.scheduledAt !== undefined) {
                existing.scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : undefined;
            }
        }

        const nextStatus = cleanString(body?.status, 40);
        if (nextStatus && nextStatus !== existing.status) {
            if (!EDITORIAL_STATUSES.has(nextStatus)) {
                return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 });
            }

            if (nextStatus === 'published' && !canPublishArticle) {
                return NextResponse.json(
                    { success: false, error: 'Only Chief Editor or Admin can directly publish an article.' },
                    { status: 403 }
                );
            }

            if (isEditorial) {
                existing.status = nextStatus;
            } else if (
                isDarsCoordinator &&
                ['coordinator_approved', 'submitted', 'resubmitted', 'revision_requested', 'revision_required', 'rejected'].includes(nextStatus)
            ) {
                existing.status = nextStatus;
            } else if (
                isOwner &&
                ['draft', 'submitted', 'resubmitted'].includes(nextStatus) &&
                isEditableStatus
            ) {
                existing.status =
                    existing.status !== 'draft' && nextStatus === 'submitted' ? 'resubmitted' : nextStatus;
            } else {
                return NextResponse.json({ success: false, error: 'Status transition not allowed' }, { status: 403 });
            }

            if (existing.status === 'published' && !existing.publishedAt) {
                existing.publishedAt = new Date();
            }

            const reviewNote = cleanString(body?.reviewNote, 600);
            const isInternal = Boolean(body?.isInternal) && isEditorial;
            if (reviewNote || isDarsCoordinator || isEditorial) {
                existing.reviewNotes.push({
                    reviewerId: session.sub,
                    reviewerName: session.name,
                    role: session.role,
                    action: existing.status,
                    note: reviewNote,
                    isInternal,
                    createdAt: new Date(),
                });
            }
        } else if (cleanString(body?.reviewNote, 600) && (isEditorial || isDarsCoordinator)) {
            existing.reviewNotes.push({
                reviewerId: session.sub,
                reviewerName: session.name,
                role: session.role,
                action: 'comment',
                note: cleanString(body?.reviewNote, 600),
                isInternal: Boolean(body?.isInternal) && isEditorial,
                createdAt: new Date(),
            });
        }

        if (contentMutated) {
            const nextVer = (Number(existing.currentVersion) || 1) + 1;
            existing.currentVersion = nextVer;
            await ArticleVersion.create({
                articleId: existing._id,
                versionNumber: nextVer,
                title: existing.title,
                subtitle: existing.subtitle,
                excerpt: existing.excerpt,
                content: existing.content,
                contentHtml: existing.contentHtml,
                documentUrl: existing.documentUrl,
                editedById: session.sub,
                editedByName: session.name,
                note: cleanString(body?.versionNote, 300) || `Updated (${existing.status})`,
                createdAt: new Date(),
            });
        }

        existing.updatedAt = new Date();
        await existing.save();

        if (previousStatus !== existing.status) {
            if (existing.status === 'coordinator_approved' || existing.status === 'resubmitted') {
                await createNotification({
                    targetRole: 'editor',
                    title: 'Article Ready for Editorial Review',
                    message: `"${existing.title}" (${existing.status.replace(/_/g, ' ')}) by ${existing.authorName}.`,
                    link: '/magazine/editor/submissions',
                });
            }
            if (
                existing.authorId &&
                ['revision_requested', 'revision_required', 'approved', 'scheduled', 'published', 'rejected'].includes(
                    existing.status
                )
            ) {
                await createNotification({
                    recipientId: String(existing.authorId),
                    title: `Article ${existing.status.replace(/_/g, ' ')}`,
                    message: `Your article "${existing.title}" is now marked as ${existing.status.replace(/_/g, ' ')}.`,
                    link: existing.status === 'published' ? `/magazine/articles/${existing.slug}` : '/student',
                });
            }
        }

        await recordAuditLog({
            session,
            action: 'article_updated',
            targetType: 'Article',
            targetId: id,
            details: `${existing.title} -> ${existing.status}`,
        });

        invalidateCachePrefixes(['mag:', 'pub:dars']);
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

        if (!isOwnerDraft && !['admin', 'chief_editor', 'editor'].includes(session.role)) {
            return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }

        await existing.deleteOne();
        await ArticleVersion.deleteMany({ articleId: id });
        invalidateCachePrefixes(['mag:', 'pub:dars']);
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to delete article' }, { status: 500 });
    }
}
