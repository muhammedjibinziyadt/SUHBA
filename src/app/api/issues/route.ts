import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Article, Issue } from '@/lib/models';
import { requireRole } from '@/lib/auth';
import { cleanString, isValidObjectId, sanitizeUrl, slugify } from '@/lib/validation';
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

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const showAll = searchParams.get('all') === 'true';

        if (showAll) {
            const session = await requireRole(['admin', 'chief_editor', 'editor']);
            if (!session) {
                return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
            }
        }

        await dbConnect();
        const query = showAll ? {} : { status: 'published' };
        const issues = await Issue.find(query)
            .sort({ volume: -1, issueNumber: -1, createdAt: -1 })
            .lean();

        return NextResponse.json({ success: true, data: issues });
    } catch (error) {
        console.error('Error fetching issues:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch issues' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await requireRole(['admin', 'chief_editor', 'editor']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const title = cleanString(body?.title, 180);
        const issueNumber = Number(body?.issueNumber);
        const volume = Number(body?.volume) || 1;

        if (!title || !Number.isInteger(issueNumber) || issueNumber < 1) {
            return NextResponse.json(
                { success: false, error: 'Title and valid issue number are required' },
                { status: 400 }
            );
        }

        const coverCheck = sanitizeUrl(body?.coverImage, true);
        const pdfCheck = sanitizeUrl(body?.pdfUrl, true);
        if (!coverCheck.valid || !pdfCheck.valid) {
            return NextResponse.json({ success: false, error: 'Invalid cover or PDF URL' }, { status: 400 });
        }

        const articleIds = Array.isArray(body?.articleIds)
            ? body.articleIds.filter((id: unknown): id is string => typeof id === 'string' && isValidObjectId(id))
            : [];

        const rawStatus = cleanString(body?.status, 40) || 'draft';
        let status = ALLOWED_ISSUE_STATUSES.has(rawStatus) ? rawStatus : 'draft';
        if (status === 'published' && !['admin', 'chief_editor'].includes(session.role)) {
            status = 'ready_to_publish';
        }

        await dbConnect();
        const created = await Issue.create({
            issueNumber,
            volume,
            month: cleanString(body?.month, 40),
            year: Number(body?.year) || new Date().getFullYear(),
            title,
            slug: slugify(`vol-${volume}-issue-${issueNumber}-${title}`, 'issue'),
            description: cleanString(body?.description, 1500),
            editorsNote: cleanString(body?.editorsNote, 3000),
            coverImage: coverCheck.value,
            pdfUrl: pdfCheck.value,
            layoutTemplate: cleanString(body?.layoutTemplate, 40) || 'classic',
            articleIds,
            sections: Array.isArray(body?.sections) ? body.sections : [],
            pages: Array.isArray(body?.pages) ? body.pages : [],
            status,
            scheduledAt: body?.scheduledAt ? new Date(body.scheduledAt) : undefined,
            publishedAt: status === 'published' ? new Date() : undefined,
            createdAt: new Date(),
        });

        if (articleIds.length > 0) {
            const articleUpdate: Record<string, unknown> = { issueId: created._id };
            if (status === 'published') {
                articleUpdate.status = 'published';
                articleUpdate.publishedAt = new Date();
            }
            await Article.updateMany(
                { _id: { $in: articleIds }, status: { $in: ['approved', 'scheduled', 'published'] } },
                articleUpdate
            );
        }

        if (status === 'published') {
            await createNotification({
                targetRole: 'student',
                title: 'New Magazine Issue Published',
                message: `Issue #${issueNumber}: ${title} is now live!`,
                link: `/magazine/issues/${created.slug}`,
            });
        }

        await recordAuditLog({
            session,
            action: 'issue_created',
            targetType: 'Issue',
            targetId: String(created._id),
            details: `${title} (${status})`,
        });

        invalidateCachePrefixes(['mag:', 'pub:dars']);
        return NextResponse.json({ success: true, data: created }, { status: 201 });
    } catch (error) {
        console.error('Error creating issue:', error);
        return NextResponse.json({ success: false, error: 'Failed to create issue' }, { status: 400 });
    }
}
