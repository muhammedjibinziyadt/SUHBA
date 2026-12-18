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
    slugify,
} from '@/lib/validation';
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
        const editorsChoice = searchParams.get('editorsChoice') === 'true';
        const trending = searchParams.get('trending') === 'true';
        const tag = cleanString(searchParams.get('tag'), 50);
        const q = cleanString(searchParams.get('q'), 100);

        const query: Record<string, unknown> = {};

        if (scope === 'editorial') {
            const session = await requireCommitteePermission('articles');
            if (!session) {
                return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
            }
        } else {
            // Public requests MUST only ever return published content
            query.status = 'published';
        }

        if (category && category !== 'all') query.category = category;
        if (categoryId && isValidObjectId(categoryId)) {
            query.$and = query.$and || [];
            (query.$and as Record<string, unknown>[]).push({
                $or: [{ categoryId }, { additionalCategoryIds: categoryId }],
            });
        }
        if (issueId && isValidObjectId(issueId)) query.issueId = issueId;
        if (darsId && isValidObjectId(darsId)) query.darsId = darsId;
        if (authorProfileId && isValidObjectId(authorProfileId)) query.authorProfileId = authorProfileId;
        if (['ml', 'ar', 'en'].includes(language)) query.language = language;
        if (featured) query.isFeatured = true;
        if (editorsChoice) query.isEditorsChoice = true;
        if (trending) query.isTrending = true;
        if (tag) query.tags = tag;

        if (q) {
            const safeRegex = new RegExp(escapeRegex(q), 'i');
            query.$and = query.$and || [];
            (query.$and as Record<string, unknown>[]).push({
                $or: [
                    { title: safeRegex },
                    { subtitle: safeRegex },
                    { excerpt: safeRegex },
                    { content: safeRegex },
                    { authorName: safeRegex },
                    { category: safeRegex },
                    { tags: safeRegex },
                ],
            });
        }

        await dbConnect();
        const articles = await Article.find(query)
            .populate('darsId', 'name place slug')
            .populate('issueId', 'title issueNumber volume slug')
            .populate('categoryId', 'name nameMl slug')
            .populate('additionalCategoryIds', 'name nameMl slug')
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
    const session = await requireCommitteePermission('articles');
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

        const effectiveContent = rawContent || (documentUrlCheck.value ? 'Document attached.' : '');
        if (!title || !effectiveContent) {
            return NextResponse.json(
                { success: false, error: 'Article title and content are required' },
                { status: 400 }
            );
        }

        const coverCheck = sanitizeUrl(body?.coverImage, true);
        if (!coverCheck.valid) {
            return NextResponse.json({ success: false, error: 'Invalid coverImage URL' }, { status: 400 });
        }

        const authorPhotoCheck = sanitizeUrl(body?.authorPhoto, true);
        if (!authorPhotoCheck.valid) {
            return NextResponse.json({ success: false, error: 'Invalid authorPhoto URL' }, { status: 400 });
        }

        const additionalImages = Array.isArray(body?.additionalImages)
            ? body.additionalImages
                  .map((u: unknown) => sanitizeUrl(u, true))
                  .filter((r: { valid: boolean; value: string }) => r.valid && r.value)
                  .map((r: { value: string }) => r.value)
            : [];

        const additionalCategoryIds = Array.isArray(body?.additionalCategoryIds)
            ? body.additionalCategoryIds.filter((cid: unknown): cid is string => typeof cid === 'string' && isValidObjectId(cid))
            : [];

        const references = Array.isArray(body?.references)
            ? body.references.map((r: unknown) => cleanString(r, 300)).filter(Boolean)
            : [];

        const quotations = Array.isArray(body?.quotations)
            ? body.quotations.map((q: unknown) => cleanString(q, 500)).filter(Boolean)
            : [];

        const tags = Array.isArray(body?.tags)
            ? body.tags.map((t: unknown) => cleanString(t, 50)).filter(Boolean)
            : [];

        const category = cleanString(body?.category, 80) || 'General';
        const categoryId = cleanString(body?.categoryId, 60);
        const authorProfileId = cleanString(body?.authorProfileId, 60);
        const language = ['ml', 'en', 'ar'].includes(body?.language) ? body.language : 'ml';
        const canPublish = hasPermission(session, 'publish');

        const allowedStatuses = new Set(['draft', 'approved', 'scheduled', 'published']);
        let status = allowedStatuses.has(body?.status) ? body.status : 'draft';
        if (status === 'published' && !canPublish) {
            status = 'approved';
        }

        const rawDarsId = cleanString(body?.darsId, 60);
        const darsId = rawDarsId && isValidObjectId(rawDarsId) ? rawDarsId : undefined;
        const issueIdRaw = cleanString(body?.issueId, 60);

        const now = new Date();
        const publishedAt =
            status === 'published'
                ? body?.publishedAt
                    ? new Date(body.publishedAt)
                    : now
                : undefined;

        await dbConnect();
        const created = await Article.create({
            title,
            subtitle,
            slug: slugify(title, 'article'),
            excerpt: cleanString(body?.excerpt, 400) || effectiveContent.slice(0, 180),
            content: effectiveContent,
            contentHtml,
            coverImage: coverCheck.value,
            imageCaption: cleanString(body?.imageCaption, 300),
            additionalImages,
            documentUrl: documentUrlCheck.value,
            documentType: ['docx', 'pdf'].includes(body?.documentType) ? body.documentType : '',
            category,
            categoryId: categoryId && isValidObjectId(categoryId) ? categoryId : undefined,
            additionalCategoryIds,
            language,
            authorId: isValidObjectId(session.sub) ? session.sub : undefined,
            authorProfileId: authorProfileId && isValidObjectId(authorProfileId) ? authorProfileId : undefined,
            authorName: cleanString(body?.authorName, 120) || session.name,
            authorPhoto: authorPhotoCheck.value,
            darsId,
            issueId: issueIdRaw && isValidObjectId(issueIdRaw) ? issueIdRaw : undefined,
            references,
            quotations,
            tags,
            originalityDeclared: true,
            isFeatured: Boolean(body?.isFeatured),
            isEditorsChoice: Boolean(body?.isEditorsChoice),
            isTrending: Boolean(body?.isTrending),
            seoTitle: cleanString(body?.seoTitle, 160),
            metaDescription: cleanString(body?.metaDescription, 320),
            currentVersion: 1,
            status,
            readTimeMinutes: estimateReadTimeMinutes(effectiveContent),
            scheduledAt: body?.scheduledAt ? new Date(body.scheduledAt) : undefined,
            publishedAt,
            createdAt: now,
            updatedAt: now,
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
            note: `Committee created (${status})`,
            createdAt: now,
        });

        await recordAuditLog({
            session,
            action: 'article_created',
            targetType: 'Article',
            targetId: String(created._id),
            details: `${title} (${status})`,
        });

        invalidateCachePrefixes(['mag:', 'pub:dars']);
        revalidatePath('/magazine');
        revalidatePath('/magazine/articles');
        return NextResponse.json({ success: true, data: created }, { status: 201 });
    } catch (error) {
        console.error('Error creating article:', error);
        return NextResponse.json({ success: false, error: 'Failed to create article' }, { status: 400 });
    }
}
