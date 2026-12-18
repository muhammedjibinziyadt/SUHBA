import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Article, ArticleVersion } from '@/lib/models';
import { requireCommitteePermission } from '@/lib/auth';
import { isValidObjectId } from '@/lib/validation';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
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
        const article = await Article.findById(id).select('_id').lean();
        if (!article) {
            return NextResponse.json({ success: false, error: 'Article not found' }, { status: 404 });
        }

        const versions = await ArticleVersion.find({ articleId: id })
            .sort({ versionNumber: -1 })
            .lean();

        return NextResponse.json({ success: true, data: versions });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to fetch versions' }, { status: 500 });
    }
}
