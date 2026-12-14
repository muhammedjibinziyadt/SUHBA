import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Article, ArticleVersion } from '@/lib/models';
import { getSession } from '@/lib/auth';
import {
    cleanString,
    estimateReadTimeMinutes,
    isValidObjectId,
    sanitizeUrl,
    slugify,
} from '@/lib/validation';
import { createNotification } from '@/lib/notifications';
import { recordAuditLog } from '@/lib/audit';
import { invalidateCachePrefixes } from '@/lib/server-cache';

function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const scope = searchParams.get('scope') || 'public';
        const category = cleanString(searchParams.get('category'), 60);
        const categoryId = cleanString(searchParams.get('categoryId'), 60);
        const issueId = cleanString(searchParams.get('issueId'), 60);
        const darsId = cleanString(searchParams.get('darsId'), 60);
        const authorProfileId = cleanString(searchParams.get('authorProfileId'), 60);
        const language = cleanString(searchParams.get('language'), 10);
        const featured = searchParams.get('featured') === 'true';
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
            if (!session || !['admin', 'chief_editor', 'editor'].includes(session.role)) {
                return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
            }
            query.status = { $ne: 'draft' };
        } else {
            query.status = 'published';
        }

        if (category && category !== 'all') query.category = category;
        if (categoryId && isValidObjectId(categoryId)) query.categoryId = categoryId;
        if (issueId && isValidObjectId(issueId)) query.issueId = issueId;
        if (darsId && isValidObjectId(darsId)) query.darsId = darsId;
        if (authorProfileId && isValidObjectId(authorProfileId)) query.authorProfileId = authorProfileId;
        if (['ml', 'ar', 'en'].includes(language)) query.language = language;
        if (featured) query.isFeatured = true;

        if (q) {
            const safeRegex = new RegExp(escapeRegex(q), 'i');
            query.$or = [
                { title: safeRegex },
                { subtitle: safeRegex },
                { excerpt: safeRegex },
                { content: safeRegex },
                { authorName: safeRegex },
                { category: safeRegex },
            ];
        }

        await dbConnect();
        const articles = await Article.find(query)
            .populate('darsId', 'name place slug')
            .populate('issueId', 'title issueNumber volume slug')
            .populate('categoryId', 'name nameMl slug')
            .populate('authorProfileId', 'name slug photo designation')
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
        const title = cleanString(body?.title, 220);
        const subtitle = cleanString(body?.subtitle, 280);
        const rawContent = cleanString(body?.content, 60000);
        const contentHtml = typeof body?.contentHtml === 'string' ? body.contentHtml.slice(0, 80000) : '';
        const documentUrlCheck = sanitizeUrl(body?.documentUrl, true);
        if (!documentUrlCheck.valid) {
            return NextResponse.json({ success: false, error: 'Invalid documentUrl' }, { status: 400 });
        }

        const effectiveContent = rawContent || (documentUrlCheck.value ? 'Document submission attached.' : '');
        if (!title || !effectiveContent) {
            return NextResponse.json(
                { success: false, error: 'Article title and content (or document upload) are required' },
                { status: 400 }
            );
        }

        const coverCheck = sanitizeUrl(body?.coverImage, true);
        if (!coverCheck.valid) {
            return NextResponse.json({ success: false, error: 'Invalid coverImage URL' }, { status: 400 });
        }

        const additionalImages = Array.isArray(body?.additionalImages)
            ? body.additionalImages
                  .map((u: unknown) => sanitizeUrl(u, true))
                  .filter((r: { valid: boolean; value: string }) => r.valid && r.value)
                  .map((r: { value: string }) => r.value)
            : [];

        const references = Array.isArray(body?.references)
            ? body.references.map((r: unknown) => cleanString(r, 300)).filter(Boolean)
            : [];

        const category = cleanString(body?.category, 80) || 'General';
        const categoryId = cleanString(body?.categoryId, 60);
        const authorProfileId = cleanString(body?.authorProfileId, 60);
        const language = ['ml', 'en', 'ar'].includes(body?.language) ? body.language : 'ml';
        const isEditorial = ['admin', 'chief_editor', 'editor'].includes(session.role);

        const requestedStatus = body?.status === 'submitted' ? 'submitted' : 'draft';
        const status =
            isEditorial && ['approved', 'scheduled', 'published', 'submitted', 'draft'].includes(body?.status)
                ? body.status === 'published' && !['admin', 'chief_editor'].includes(session.role)
                    ? 'approved'
                    : body.status
                : requestedStatus;

        const darsId =
            session.darsId ||
            (isValidObjectId(cleanString(body?.darsId, 60)) ? cleanString(body?.darsId, 60) : undefined);

        await dbConnect();
        const created = await Article.create({
            title,
            subtitle,
            slug: slugify(title, 'article'),
            excerpt: cleanString(body?.excerpt, 400) || effectiveContent.slice(0, 180),
            content: effectiveContent,
            contentHtml,
            coverImage: coverCheck.value,
            additionalImages,
            documentUrl: documentUrlCheck.value,
            documentType: ['docx', 'pdf'].includes(body?.documentType) ? body.documentType : '',
            category,
            categoryId: categoryId && isValidObjectId(categoryId) ? categoryId : undefined,
            language,
            authorId: isValidObjectId(session.sub) ? session.sub : undefined,
            authorProfileId: authorProfileId && isValidObjectId(authorProfileId) ? authorProfileId : undefined,
            authorName: cleanString(body?.authorName, 120) || session.name,
            darsId,
            issueId: isValidObjectId(cleanString(body?.issueId, 60)) ? cleanString(body?.issueId, 60) : undefined,
            references,
            originalityDeclared: Boolean(body?.originalityDeclared),
            isFeatured: isEditorial ? Boolean(body?.isFeatured) : false,
            seoTitle: cleanString(body?.seoTitle, 160),
            metaDescription: cleanString(body?.metaDescription, 320),
            currentVersion: 1,
            status,
            readTimeMinutes: estimateReadTimeMinutes(effectiveContent),
            scheduledAt: body?.scheduledAt ? new Date(body.scheduledAt) : undefined,
            publishedAt: status === 'published' ? new Date() : undefined,
            createdAt: new Date(),
            updatedAt: new Date(),
        });

        await ArticleVersion.create({
            articleId: created._id,
            versionNumber: 1,
            title: created.title,
            subtitle: created.subtitle,
            excerpt: created.excerpt,
            content: created.content,
            contentHtml: created.contentHtml,
            documentUrl: created.documentUrl,
            editedById: session.sub,
            editedByName: session.name,
            note: `Initial ${status} created`,
            createdAt: new Date(),
        });

        if (status === 'submitted') {
            await createNotification({
                targetRole: 'coordinator',
                title: 'New Article Submission',
                message: `${created.authorName} submitted "${title}" for review.`,
                link: '/magazine/coordinator/submissions',
            });
            await createNotification({
                targetRole: 'editor',
                title: 'New Article Submission',
                message: `${created.authorName} submitted "${title}".`,
                link: '/magazine/editor/submissions',
            });
        }

        await recordAuditLog({
            session,
            action: 'article_created',
            targetType: 'Article',
            targetId: String(created._id),
            details: `${title} (${status})`,
        });

        invalidateCachePrefixes(['mag:', 'pub:dars']);
        return NextResponse.json({ success: true, data: created }, { status: 201 });
    } catch (error) {
        console.error('Error creating article:', error);
        return NextResponse.json({ success: false, error: 'Failed to create article' }, { status: 400 });
    }
}
