import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Article, ArticleVersion } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { isValidObjectId } from '@/lib/validation';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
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
        const article = await Article.findById(id).select('authorId darsId').lean();
        if (!article) {
            return NextResponse.json({ success: false, error: 'Article not found' }, { status: 404 });
        }

        const isEditorial = ['admin', 'chief_editor', 'editor'].includes(session.role);
        const isOwner = String(article.authorId || '') === session.sub;
        const isCoord =
            session.role === 'coordinator' && Boolean(session.darsId) && String(article.darsId || '') === session.darsId;

        if (!isEditorial && !isOwner && !isCoord) {
            return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }

        const versions = await ArticleVersion.find({ articleId: id })
            .sort({ versionNumber: -1 })
            .lean();

        return NextResponse.json({ success: true, data: versions });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to fetch versions' }, { status: 500 });
    }
}
