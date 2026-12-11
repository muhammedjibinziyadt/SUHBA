import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Article } from '@/lib/models';
import { getSession } from '@/lib/auth';
import {
    cleanString,
    estimateReadTimeMinutes,
    isValidObjectId,
    sanitizeUrl,
    slugify,
} from '@/lib/validation';
import { createNotification } from '@/lib/notifications';

function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const scope = searchParams.get('scope') || 'public';
        const category = cleanString(searchParams.get('category'), 60);
        const issueId = cleanString(searchParams.get('issueId'), 60);
        const darsId = cleanString(searchParams.get('darsId'), 60);
        const q = cleanString(searchParams.get('q'), 100);

        const query: Record<string, unknown> = {};

        if (scope === 'mine') {
            const session = await getSession();
            if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
            if (isValidObjectId(session.sub)) {
                query.authorId = session.sub;
            }
        } else if (scope === 'dars') {
            const session = await getSession();
            if (!session || !['admin', 'coordinator'].includes(session.role)) {
                return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
            }
            if (session.role === 'coordinator') {
                if (!session.darsId) return NextResponse.json({ success: true, data: [] });
                query.darsId = session.darsId;
            }
            query.status = { $ne: 'draft' };
        } else if (scope === 'editorial') {
            const session = await getSession();
            if (!session || !['admin', 'editor'].includes(session.role)) {
                return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
            }
            query.status = { $ne: 'draft' };
        } else {
            query.status = 'published';
        }

        if (category && category !== 'all') query.category = category;
        if (issueId && isValidObjectId(issueId)) query.issueId = issueId;
        if (darsId && isValidObjectId(darsId)) query.darsId = darsId;

        if (q) {
            const safeRegex = new RegExp(escapeRegex(q), 'i');
            query.$or = [
                { title: safeRegex },
                { excerpt: safeRegex },
                { authorName: safeRegex },
                { category: safeRegex },
            ];
        }

        await dbConnect();
        const articles = await Article.find(query)
            .populate('darsId', 'name place')
            .populate('issueId', 'title issueNumber volume slug')
            .sort({ publishedAt: -1, updatedAt: -1, createdAt: -1 })
            .lean();

        return NextResponse.json({ success: true, data: articles });
    } catch (error) {
        console.error('Error fetching articles:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch articles' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const title = cleanString(body?.title, 200);
        const content = cleanString(body?.content, 50000);
        const excerpt = cleanString(body?.excerpt, 400);
        const category = cleanString(body?.category, 60) || 'General';
        const language = ['ml', 'en', 'ar'].includes(body?.language) ? body.language : 'ml';

        if (!title || !content) {
            return NextResponse.json(
                { success: false, error: 'Article title and content are required' },
                { status: 400 }
            );
        }

        const coverCheck = sanitizeUrl(body?.coverImage, true);
        if (!coverCheck.valid) {
            return NextResponse.json({ success: false, error: 'Invalid coverImage URL' }, { status: 400 });
        }

        const requestedStatus = body?.status === 'submitted' ? 'submitted' : 'draft';
        const status =
            (session.role === 'admin' || session.role === 'editor') &&
            ['approved', 'published', 'submitted', 'draft'].includes(body?.status)
                ? body.status
                : requestedStatus;

        const darsId = session.darsId || (isValidObjectId(cleanString(body?.darsId, 60)) ? cleanString(body?.darsId, 60) : undefined);

        await dbConnect();
        const created = await Article.create({
            title,
            slug: slugify(title, 'article'),
            excerpt: excerpt || content.slice(0, 180),
            content,
            coverImage: coverCheck.value,
            category,
            language,
            authorId: isValidObjectId(session.sub) ? session.sub : undefined,
            authorName: cleanString(body?.authorName, 120) || session.name,
            darsId,
            issueId: isValidObjectId(cleanString(body?.issueId, 60)) ? cleanString(body?.issueId, 60) : undefined,
            status,
            readTimeMinutes: estimateReadTimeMinutes(content),
            publishedAt: status === 'published' ? new Date() : undefined,
            createdAt: new Date(),
            updatedAt: new Date(),
        });

        if (status === 'submitted') {
            await createNotification({
                targetRole: 'coordinator',
                title: 'New Article Submission',
                message: `${session.name} submitted "${title}" for review.`,
                link: '/coordinator',
            });
            await createNotification({
                targetRole: 'editor',
                title: 'New Article Submission',
                message: `${session.name} submitted "${title}".`,
                link: '/editorial',
            });
        }

        return NextResponse.json({ success: true, data: created }, { status: 201 });
    } catch (error) {
        console.error('Error creating article:', error);
        return NextResponse.json({ success: false, error: 'Failed to create article' }, { status: 400 });
    }
}
