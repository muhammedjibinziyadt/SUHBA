import dbConnect from '@/lib/db';
import { Article, Dars, Issue } from '@/lib/models';

export interface PublicDarsItem {
    _id: string;
    name: string;
    slug: string;
    place: string;
    district: string;
    usthadName: string;
    phoneNumber: string;
    image: string;
    description: string;
}

export interface PublicIssueItem {
    _id: string;
    issueNumber: number;
    volume: number;
    title: string;
    slug: string;
    description: string;
    coverImage: string;
    pdfUrl: string;
    publishedAt: string | null;
    articleCount: number;
}

export interface PublicArticleItem {
    _id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    coverImage: string;
    category: string;
    language: string;
    authorName: string;
    darsName: string;
    darsPlace: string;
    darsId: string;
    issueId: string;
    issueTitle: string;
    issueSlug: string;
    issueNumber: number | null;
    issueVolume: number | null;
    readTimeMinutes: number;
    viewCount: number;
    publishedAt: string | null;
}

function toIdString(val: unknown): string {
    if (!val) return '';
    if (typeof val === 'string') return val;
    if (typeof val === 'object' && val !== null && '_id' in val) {
        return String((val as { _id: unknown })._id);
    }
    return String(val);
}

function serializeArticle(doc: Record<string, unknown>): PublicArticleItem {
    const darsObj =
        doc.darsId && typeof doc.darsId === 'object'
            ? (doc.darsId as Record<string, unknown>)
            : null;
    const issueObj =
        doc.issueId && typeof doc.issueId === 'object'
            ? (doc.issueId as Record<string, unknown>)
            : null;

    return {
        _id: String(doc._id),
        title: String(doc.title || ''),
        slug: String(doc.slug || ''),
        excerpt: String(doc.excerpt || ''),
        content: String(doc.content || ''),
        coverImage: String(doc.coverImage || ''),
        category: String(doc.category || 'general'),
        language: String(doc.language || 'ml'),
        authorName: String(doc.authorName || ''),
        darsName: darsObj ? String(darsObj.name || '') : '',
        darsPlace: darsObj ? String(darsObj.place || '') : '',
        darsId: darsObj ? toIdString(darsObj._id) : toIdString(doc.darsId),
        issueId: issueObj ? toIdString(issueObj._id) : toIdString(doc.issueId),
        issueTitle: issueObj ? String(issueObj.title || '') : '',
        issueSlug: issueObj ? String(issueObj.slug || '') : '',
        issueNumber: issueObj && typeof issueObj.issueNumber === 'number' ? issueObj.issueNumber : null,
        issueVolume: issueObj && typeof issueObj.volume === 'number' ? issueObj.volume : null,
        readTimeMinutes: Number(doc.readTimeMinutes || 1),
        viewCount: Number(doc.viewCount || 0),
        publishedAt: doc.publishedAt ? new Date(doc.publishedAt as string | Date).toISOString() : null,
    };
}

export async function getPublicDarsList(): Promise<PublicDarsItem[]> {
    try {
        await dbConnect();
        const rows = await Dars.find({ isActive: true }).sort({ name: 1 }).lean();
        return rows.map((row) => {
            const rawImage = typeof row.image === 'string' ? row.image.trim() : '';
            const safeImage = rawImage.startsWith('http') || rawImage.startsWith('/') ? rawImage : '';
            return {
                _id: String(row._id),
                name: String(row.name || ''),
                slug: String(row.slug || ''),
                place: String(row.place || ''),
                district: String(row.district || ''),
                usthadName: String(row.usthadName || ''),
                phoneNumber: String(row.phoneNumber || ''),
                image: safeImage,
                description: String(row.description || ''),
            };
        });
    } catch {
        return [];
    }
}

export async function getPublishedIssues(): Promise<PublicIssueItem[]> {
    try {
        await dbConnect();
        const rows = await Issue.find({ status: 'published' })
            .sort({ publishedAt: -1, createdAt: -1 })
            .lean();
        return rows.map((row) => ({
            _id: String(row._id),
            issueNumber: Number(row.issueNumber || 1),
            volume: Number(row.volume || 1),
            title: String(row.title || ''),
            slug: String(row.slug || ''),
            description: String(row.description || ''),
            coverImage: String(row.coverImage || ''),
            pdfUrl: String(row.pdfUrl || ''),
            publishedAt: row.publishedAt ? new Date(row.publishedAt as Date).toISOString() : null,
            articleCount: Array.isArray(row.articleIds) ? row.articleIds.length : 0,
        }));
    } catch {
        return [];
    }
}

export async function getPublishedArticles(limit = 30): Promise<PublicArticleItem[]> {
    try {
        await dbConnect();
        const rows = await Article.find({ status: 'published' })
            .populate('darsId', 'name place')
            .populate('issueId', 'title issueNumber volume slug')
            .sort({ publishedAt: -1, createdAt: -1 })
            .limit(limit)
            .lean();
        return rows.map((r) => serializeArticle(r as unknown as Record<string, unknown>));
    } catch {
        return [];
    }
}

export async function getPublishedIssueBySlug(slug: string): Promise<{
    issue: PublicIssueItem | null;
    articles: PublicArticleItem[];
}> {
    try {
        await dbConnect();
        const issueRow = await Issue.findOne({ slug, status: 'published' }).lean();
        if (!issueRow) return { issue: null, articles: [] };

        const orderedIds = Array.isArray(issueRow.articleIds)
            ? issueRow.articleIds.map((id: unknown) => String(id))
            : [];

        const rawArticles = await Article.find({
            status: 'published',
            $or: [{ issueId: issueRow._id }, { _id: { $in: issueRow.articleIds || [] } }],
        })
            .populate('darsId', 'name place')
            .populate('issueId', 'title issueNumber volume slug')
            .lean();

        const serialized = rawArticles.map((r) => serializeArticle(r as unknown as Record<string, unknown>));
        serialized.sort((a, b) => {
            const idxA = orderedIds.indexOf(a._id);
            const idxB = orderedIds.indexOf(b._id);
            if (idxA === -1 && idxB === -1) return 0;
            if (idxA === -1) return 1;
            if (idxB === -1) return -1;
            return idxA - idxB;
        });

        return {
            issue: {
                _id: String(issueRow._id),
                issueNumber: Number(issueRow.issueNumber || 1),
                volume: Number(issueRow.volume || 1),
                title: String(issueRow.title || ''),
                slug: String(issueRow.slug || ''),
                description: String(issueRow.description || ''),
                coverImage: String(issueRow.coverImage || ''),
                pdfUrl: String(issueRow.pdfUrl || ''),
                publishedAt: issueRow.publishedAt
                    ? new Date(issueRow.publishedAt as Date).toISOString()
                    : null,
                articleCount: serialized.length,
            },
            articles: serialized,
        };
    } catch {
        return { issue: null, articles: [] };
    }
}

export async function getPublishedArticleBySlug(slug: string): Promise<{
    article: PublicArticleItem | null;
    prevArticle: { title: string; slug: string } | null;
    nextArticle: { title: string; slug: string } | null;
}> {
    try {
        await dbConnect();
        const row = await Article.findOne({ slug, status: 'published' })
            .populate('darsId', 'name place')
            .populate('issueId', 'title issueNumber volume slug articleIds')
            .lean();
        if (!row) return { article: null, prevArticle: null, nextArticle: null };

        const article = serializeArticle(row as unknown as Record<string, unknown>);
        let prevArticle: { title: string; slug: string } | null = null;
        let nextArticle: { title: string; slug: string } | null = null;

        if (article.issueSlug) {
            const siblingData = await getPublishedIssueBySlug(article.issueSlug);
            const idx = siblingData.articles.findIndex((item) => item._id === article._id);
            if (idx > 0) {
                prevArticle = {
                    title: siblingData.articles[idx - 1].title,
                    slug: siblingData.articles[idx - 1].slug,
                };
            }
            if (idx !== -1 && idx < siblingData.articles.length - 1) {
                nextArticle = {
                    title: siblingData.articles[idx + 1].title,
                    slug: siblingData.articles[idx + 1].slug,
                };
            }
        }

        return { article, prevArticle, nextArticle };
    } catch {
        return { article: null, prevArticle: null, nextArticle: null };
    }
}
