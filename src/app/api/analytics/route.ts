import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { AnalyticsEvent, Article, Author, Dars, Issue, User } from '@/lib/models';
import { requireRole } from '@/lib/auth';
import { cleanString, isValidObjectId } from '@/lib/validation';

export async function GET() {
    const session = await requireRole(['admin', 'chief_editor', 'editor']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await dbConnect();

        const [
            totalDars,
            activeDars,
            totalCoordinators,
            activeStudents,
            totalAuthors,
            totalArticles,
            publishedArticles,
            approvedArticles,
            pendingReviewArticles,
            totalIssues,
            publishedIssues,
            topArticles,
            viewsAgg,
            recentSearches,
        ] = await Promise.all([
            Dars.countDocuments(),
            Dars.countDocuments({ isActive: true }),
            User.countDocuments({ role: 'coordinator', status: 'active' }),
            User.countDocuments({ role: 'student', status: 'active' }),
            Author.countDocuments({ isActive: true }),
            Article.countDocuments(),
            Article.countDocuments({ status: 'published' }),
            Article.countDocuments({ status: 'approved' }),
            Article.countDocuments({
                status: { $in: ['submitted', 'coordinator_approved', 'under_review', 'in_review', 'resubmitted'] },
            }),
            Issue.countDocuments(),
            Issue.countDocuments({ status: 'published' }),
            Article.find({ status: 'published' })
                .sort({ viewCount: -1 })
                .limit(5)
                .select('title slug authorName category viewCount readTimeMinutes')
                .lean(),
            Article.aggregate([{ $group: { _id: null, totalViews: { $sum: '$viewCount' } } }]),
            AnalyticsEvent.find({ eventType: 'search', query: { $ne: '' } })
                .sort({ createdAt: -1 })
                .limit(10)
                .lean(),
        ]);

        const totalViews = viewsAgg[0]?.totalViews || 0;

        return NextResponse.json({
            success: true,
            data: {
                totalDars,
                activeDars,
                totalCoordinators,
                activeStudents,
                totalAuthors,
                totalArticles,
                publishedArticles,
                approvedArticles,
                pendingReviewArticles,
                totalIssues,
                publishedIssues,
                totalViews,
                topArticles,
                recentSearches,
            },
        });
    } catch (error) {
        console.error('Error fetching analytics:', error);
        return NextResponse.json({ success: false, error: 'Failed to load analytics' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const eventType = cleanString(body?.eventType, 30);
        const targetId = cleanString(body?.targetId, 80);
        const query = cleanString(body?.query, 120);

        if (!['article_view', 'issue_view', 'search'].includes(eventType)) {
            return NextResponse.json({ success: false, error: 'Invalid eventType' }, { status: 400 });
        }

        await dbConnect();
        if (eventType === 'article_view' && isValidObjectId(targetId)) {
            await Article.findByIdAndUpdate(targetId, { $inc: { viewCount: 1 } });
        }

        await AnalyticsEvent.create({
            eventType,
            targetId,
            query,
            createdAt: new Date(),
        });

        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to record event' }, { status: 500 });
    }
}
