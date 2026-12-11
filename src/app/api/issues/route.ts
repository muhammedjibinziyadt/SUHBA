import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Article, Issue } from '@/lib/models';
import { requireRole } from '@/lib/auth';
import { cleanString, isValidObjectId, sanitizeUrl, slugify } from '@/lib/validation';
import { createNotification } from '@/lib/notifications';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const showAll = searchParams.get('all') === 'true';

        if (showAll) {
            const session = await requireRole(['admin', 'editor']);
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
    const session = await requireRole(['admin', 'editor']);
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

        const status = body?.status === 'published' ? 'published' : 'draft';

        await dbConnect();
        const created = await Issue.create({
            issueNumber,
            volume,
            title,
            slug: slugify(`vol-${volume}-issue-${issueNumber}-${title}`, 'issue'),
            description: cleanString(body?.description, 1500),
            coverImage: coverCheck.value,
            pdfUrl: pdfCheck.value,
            articleIds,
            status,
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
                { _id: { $in: articleIds }, status: { $in: ['approved', 'published'] } },
                articleUpdate
            );
        }

        if (status === 'published') {
            await createNotification({
                targetRole: 'student',
                title: 'New Issue Published',
                message: `Issue #${issueNumber}: ${title} is now live.`,
                link: `/magazine/${created.slug}`,
            });
        }

        return NextResponse.json({ success: true, data: created }, { status: 201 });
    } catch (error) {
        console.error('Error creating issue:', error);
        return NextResponse.json({ success: false, error: 'Failed to create issue' }, { status: 400 });
    }
}
