import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Article, Issue, IssueRevision } from '@/lib/models';
import { requireRole } from '@/lib/auth';
import { cleanString, isValidObjectId } from '@/lib/validation';
import { createNotification } from '@/lib/notifications';
import { recordAuditLog } from '@/lib/audit';
import { invalidateCachePrefixes } from '@/lib/server-cache';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
    // Only Admin or Chief Editor has final publishing authorization
    const session = await requireRole(['admin', 'chief_editor']);
    if (!session) {
        return NextResponse.json(
            { success: false, error: 'Only Chief Editor or Admin has publishing authorization.' },
            { status: 403 }
        );
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid issue ID' }, { status: 400 });
        }

        const body = await req.json().catch(() => ({}));
        await dbConnect();
        const issue = await Issue.findById(id);
        if (!issue) {
            return NextResponse.json({ success: false, error: 'Issue not found' }, { status: 404 });
        }

        const missing: string[] = [];
        if (!issue.title) missing.push('Issue title');
        if (!issue.coverImage) missing.push('Cover image');
        if ((!Array.isArray(issue.articleIds) || issue.articleIds.length === 0) && (!Array.isArray(issue.pages) || issue.pages.length === 0)) {
            missing.push('At least one approved article or structured page');
        }

        if (missing.length > 0) {
            return NextResponse.json(
                { success: false, error: `Pre-publish validation failed. Missing: ${missing.join(', ')}` },
                { status: 400 }
            );
        }

        const publishDate = body?.publishedAt ? new Date(body.publishedAt) : new Date();
        const nextRevision = (Number(issue.currentRevisionNumber) || 0) + 1;

        issue.status = 'published';
        issue.publishedAt = publishDate;
        issue.currentRevisionNumber = nextRevision;
        await issue.save();

        if (Array.isArray(issue.articleIds) && issue.articleIds.length > 0) {
            await Article.updateMany(
                { _id: { $in: issue.articleIds }, status: { $in: ['approved', 'scheduled', 'published'] } },
                { $set: { issueId: issue._id, status: 'published', publishedAt: publishDate } }
            );
        }

        const snapshot = issue.toObject();
        await IssueRevision.create({
            issueId: issue._id,
            revisionNumber: nextRevision,
            snapshot,
            publishedById: session.sub,
            publishedByName: session.name,
            note: cleanString(body?.note, 400) || `Published revision #${nextRevision}`,
            publishedAt: new Date(),
        });

        await createNotification({
            targetRole: 'student',
            title: 'New Issue Published',
            message: `Issue #${issue.issueNumber}: ${issue.title} is now live.`,
            link: `/magazine/issues/${issue.slug}`,
        });

        await recordAuditLog({
            session,
            action: 'issue_published',
            targetType: 'Issue',
            targetId: String(issue._id),
            details: `${issue.title} (Rev ${nextRevision})`,
        });

        invalidateCachePrefixes(['mag:', 'pub:dars']);
        return NextResponse.json({ success: true, data: issue });
    } catch (error) {
        console.error('Publish issue error:', error);
        return NextResponse.json({ success: false, error: 'Failed to publish issue' }, { status: 500 });
    }
}
