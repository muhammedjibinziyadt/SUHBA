import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Article, ArticleTranslation } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { cleanString, isValidObjectId } from '@/lib/validation';
import { recordAuditLog } from '@/lib/audit';
import { invalidateCachePrefixes } from '@/lib/server-cache';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid article ID' }, { status: 400 });
        }

        const { searchParams } = new URL(req.url);
        const includeDrafts = searchParams.get('all') === 'true';

        const query: Record<string, unknown> = { sourceArticleId: id };
        if (includeDrafts) {
            const session = await getSession();
            if (!session || !['admin', 'chief_editor', 'editor', 'coordinator', 'student'].includes(session.role)) {
                return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
            }
        } else {
            query.status = 'published';
        }

        await dbConnect();
        const translations = await ArticleTranslation.find(query).sort({ language: 1 }).lean();
        return NextResponse.json({ success: true, data: translations });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to fetch translations' }, { status: 500 });
    }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await getSession();
    if (!session || !['admin', 'chief_editor', 'editor', 'coordinator', 'student'].includes(session.role)) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid article ID' }, { status: 400 });
        }

        const body = await req.json();
        const language = ['ml', 'ar', 'en'].includes(body?.language) ? body.language : '';
        const title = cleanString(body?.title, 220);
        const content = cleanString(body?.content, 60000);
        if (!language || !title || !content) {
            return NextResponse.json(
                { success: false, error: 'Language, title, and content are required' },
                { status: 400 }
            );
        }

        await dbConnect();
        const source = await Article.findById(id).select('_id darsId authorId');
        if (!source) {
            return NextResponse.json({ success: false, error: 'Source article not found' }, { status: 404 });
        }

        const isEditorial = ['admin', 'chief_editor', 'editor'].includes(session.role);
        // Never allow non-editorial roles to auto-publish translations without editorial verification
        const status =
            isEditorial && ['draft', 'verified', 'published'].includes(body?.status)
                ? body.status
                : 'draft';

        const updated = await ArticleTranslation.findOneAndUpdate(
            { sourceArticleId: id, language },
            {
                $set: {
                    title,
                    subtitle: cleanString(body?.subtitle, 260),
                    excerpt: cleanString(body?.excerpt, 400),
                    content,
                    contentHtml: typeof body?.contentHtml === 'string' ? body.contentHtml.slice(0, 80000) : '',
                    status,
                    translatorName: cleanString(body?.translatorName, 120) || session.name,
                    verifiedById: status !== 'draft' ? session.sub : '',
                    verifiedByName: status !== 'draft' ? session.name : '',
                    updatedAt: new Date(),
                },
            },
            { upsert: true, new: true }
        );

        await recordAuditLog({
            session,
            action: 'article_translation_saved',
            targetType: 'ArticleTranslation',
            targetId: String(updated._id),
            details: `${language} (${status}) for article ${id}`,
        });

        invalidateCachePrefixes(['mag:']);
        return NextResponse.json({ success: true, data: updated }, { status: 201 });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to save translation' }, { status: 500 });
    }
}
