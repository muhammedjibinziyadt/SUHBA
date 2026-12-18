import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import { Article, ArticleVersion } from '@/lib/models';
import { hasPermission, requireCommitteePermission } from '@/lib/auth';
import {
    cleanString,
    estimateReadTimeMinutes,
    isValidObjectId,
    sanitizeUrl,
} from '@/lib/validation';
import { recordAuditLog } from '@/lib/audit';
import { invalidateCachePrefixes } from '@/lib/server-cache';

const EDITORIAL_STATUSES = new Set([
    'draft',
    'submitted',
    'under_review',
    'in_review',
    'revision_requested',
    'revision_required',
    'approved',
    'scheduled',
    'published',
    'rejected',
]);

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await requireCommitteePermission('articles');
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

        const canPublishArticle = hasPermission(session, 'publish');
        const body = await req.json();
        let contentMutated = false;

        if (body?.title !== undefined) {
            const title = cleanString(body.title, 220);
            if (!title) return NextResponse.json({ success: false, error: 'Title cannot be empty' }, { status: 400 });
            if (title !== existing.title) contentMutated = true;
            existing.title = title;
        }
        if (body?.subtitle !== undefined) {
            existing.subtitle = cleanString(body.subtitle, 280);
        }
        if (body?.authorName !== undefined) {
            const authorName = cleanString(body.authorName, 120);
            if (authorName) existing.authorName = authorName;
        }
        if (body?.authorProfileId !== undefined) {
            existing.authorProfileId =
                body.authorProfileId && isValidObjectId(body.authorProfileId) ? body.authorProfileId : undefined;
        }
        if (body?.authorPhoto !== undefined) {
            const photoCheck = sanitizeUrl(body.authorPhoto, true);
            if (!photoCheck.valid) return NextResponse.json({ success: false, error: 'Invalid authorPhoto URL' }, { status: 400 });
            existing.authorPhoto = photoCheck.value;
        }
        if (body?.darsId !== undefined) {
            existing.darsId = body.darsId && isValidObjectId(body.darsId) ? body.darsId : undefined;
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
        if (Array.isArray(body?.additionalCategoryIds)) {
            existing.additionalCategoryIds = body.additionalCategoryIds.filter(
                (cid: unknown): cid is string => typeof cid === 'string' && isValidObjectId(cid)
            );
        }
        if (['ml', 'en', 'ar'].includes(body?.language)) existing.language = body.language;
        if (body?.coverImage !== undefined) {
            const coverCheck = sanitizeUrl(body.coverImage, true);
            if (!coverCheck.valid) return NextResponse.json({ success: false, error: 'Invalid coverImage URL' }, { status: 400 });
            existing.coverImage = coverCheck.value;
        }
        if (body?.imageCaption !== undefined) {
            existing.imageCaption = cleanString(body.imageCaption, 300);
        }
        if (Array.isArray(body?.additionalImages)) {
            existing.additionalImages = body.additionalImages
                .map((u: unknown) => sanitizeUrl(u, true))
                .filter((r: { valid: boolean; value: string }) => r.valid && r.value)
                .map((r: { value: string }) => r.value);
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
        if (Array.isArray(body?.quotations)) {
            existing.quotations = body.quotations
                .map((q: unknown) => cleanString(q, 500))
                .filter(Boolean);
        }
        if (Array.isArray(body?.tags)) {
            existing.tags = body.tags
                .map((t: unknown) => cleanString(t, 50))
                .filter(Boolean);
        }
        if (body?.issueId !== undefined) {
            if (body.issueId && !isValidObjectId(body.issueId)) {
                return NextResponse.json({ success: false, error: 'Invalid issueId' }, { status: 400 });
            }
            existing.issueId = body.issueId || undefined;
        }
        if (typeof body?.isFeatured === 'boolean') existing.isFeatured = body.isFeatured;
        if (typeof body?.isEditorsChoice === 'boolean') existing.isEditorsChoice = body.isEditorsChoice;
        if (typeof body?.isTrending === 'boolean') existing.isTrending = body.isTrending;
        if (body?.seoTitle !== undefined) existing.seoTitle = cleanString(body.seoTitle, 160);
        if (body?.metaDescription !== undefined) existing.metaDescription = cleanString(body.metaDescription, 320);
        if (body?.publishedAt !== undefined) {
            existing.publishedAt = body.publishedAt ? new Date(body.publishedAt) : undefined;
        }
        if (body?.scheduledAt !== undefined) {
            existing.scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : undefined;
        }

        const nextStatus = cleanString(body?.status, 40);
        if (nextStatus && nextStatus !== existing.status) {
            if (!EDITORIAL_STATUSES.has(nextStatus)) {
                return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 });
            }

            if (nextStatus === 'published' && !canPublishArticle) {
                return NextResponse.json(
                    { success: false, error: 'Only Chief Editor or Super Admin can publish an article.' },
                    { status: 403 }
                );
            }

            existing.status = nextStatus;

            if (existing.status === 'published' && !existing.publishedAt) {
                existing.publishedAt = new Date();
            }

            const reviewNote = cleanString(body?.reviewNote, 600);
            if (reviewNote) {
                existing.reviewNotes.push({
                    reviewerId: session.sub,
                    reviewerName: session.name,
                    role: session.role,
                    action: existing.status,
                    note: reviewNote,
                    isInternal: Boolean(body?.isInternal),
                    createdAt: new Date(),
                });
            }
        } else if (cleanString(body?.reviewNote, 600)) {
            existing.reviewNotes.push({
                reviewerId: session.sub,
                reviewerName: session.name,
                role: session.role,
                action: 'comment',
                note: cleanString(body?.reviewNote, 600),
                isInternal: Boolean(body?.isInternal),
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

        await recordAuditLog({
            session,
            action: 'article_updated',
            targetType: 'Article',
            targetId: id,
            details: `${existing.title} -> ${existing.status}`,
        });

        invalidateCachePrefixes(['mag:', 'pub:dars']);
        revalidatePath('/magazine');
        revalidatePath('/magazine/articles');
        revalidatePath(`/magazine/articles/${existing.slug}`);
        return NextResponse.json({ success: true, data: existing });
    } catch (error) {
        console.error('Error updating article:', error);
        return NextResponse.json({ success: false, error: 'Failed to update article' }, { status: 500 });
    }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await requireCommitteePermission('articles');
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

        if (existing.status === 'published' && !hasPermission(session, 'publish')) {
            return NextResponse.json(
                { success: false, error: 'Only Chief Editor or Super Admin can delete a published article' },
                { status: 403 }
            );
        }

        await existing.deleteOne();
        await ArticleVersion.deleteMany({ articleId: id });

        await recordAuditLog({
            session,
            action: 'article_deleted',
            targetType: 'Article',
            targetId: id,
            details: existing.title,
        });

        invalidateCachePrefixes(['mag:', 'pub:dars']);
        revalidatePath('/magazine');
        revalidatePath('/magazine/articles');
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to delete article' }, { status: 500 });
    }
}
