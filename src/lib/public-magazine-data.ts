import dbConnect from '@/lib/db';
import {
    Announcement,
    Article,
    ArticleTranslation,
    Author,
    Category,
    Dars,
    Issue,
    MagazineSettings,
} from '@/lib/models';
import { ensureDefaultCategories } from '@/lib/default-categories';
import {
    buildDefaultPagesFromArticles,
    type MagazineIssuePage,
    type MagazineIssueSection,
} from '@/lib/magazine-blocks';

import { cachedQuery } from '@/lib/server-cache';

export interface PublicDarsItem {
    _id: string;
    serialNumber?: number | null;
    name: string;
    slug: string;
    darsCode?: string;
    place: string;
    district: string;
    usthadName: string;
    phoneNumber: string;
    image: string;
    description: string;
    articleCount?: number;
}

export interface PublicCategoryItem {
    _id: string;
    name: string;
    nameMl: string;
    nameAr: string;
    slug: string;
    description: string;
    thumbnail?: string;
    icon?: string;
    order: number;
    articleCount?: number;
}

export interface PublicAuthorItem {
    _id: string;
    name: string;
    slug: string;
    bio: string;
    photo: string;
    designation: string;
    darsId: string;
    darsName: string;
    darsSlug: string;
    isFeatured: boolean;
}

export interface PublicIssueItem {
    _id: string;
    issueNumber: number;
    volume: number;
    month: string;
    year: number;
    title: string;
    slug: string;
    description: string;
    editorsNote: string;
    coverImage: string;
    pdfUrl: string;
    publishedAt: string | null;
    articleCount: number;
    sections: MagazineIssueSection[];
    pages: MagazineIssuePage[];
}

export interface PublicTranslationItem {
    _id: string;
    language: 'ml' | 'ar' | 'en';
    title: string;
    subtitle: string;
    excerpt: string;
    content: string;
    contentHtml: string;
    translatorName: string;
}

export interface PublicArticleItem {
    _id: string;
    title: string;
    subtitle: string;
    slug: string;
    excerpt: string;
    content: string;
    contentHtml: string;
    coverImage: string;
    imageCaption?: string;
    additionalImages?: string[];
    documentUrl: string;
    documentType: string;
    category: string;
    categorySlug: string;
    categoryId: string;
    additionalCategories?: Array<{ name: string; slug: string }>;
    language: string;
    authorName: string;
    authorPhoto?: string;
    authorProfileId: string;
    authorSlug: string;
    darsName: string;
    darsPlace: string;
    darsSlug: string;
    darsId: string;
    issueId: string;
    issueTitle: string;
    issueSlug: string;
    issueNumber: number | null;
    issueVolume: number | null;
    references: string[];
    quotations?: string[];
    tags?: string[];
    isFeatured: boolean;
    isEditorsChoice?: boolean;
    isTrending?: boolean;
    readTimeMinutes: number;
    viewCount: number;
    publishedAt: string | null;
}

export interface PublicMagazineSettings {
    magazineName: string;
    organizationName: string;
    magazineLogo: string;
    introduction: string;
    aboutContent: string;
    newsletterEnabled: boolean;
    siteTitle?: string;
    siteDescription?: string;
    footerText?: string;
    homepageSections?: {
        showFeaturedIssue: boolean;
        showFeaturedArticle: boolean;
        showEditorsChoice: boolean;
        showTrending: boolean;
        showCategories: boolean;
        showPreviousIssues: boolean;
        showContributors: boolean;
        showAnnouncements: boolean;
    };
    editorialBoardMembers: Array<{
        name: string;
        role: string;
        darsName: string;
        photo: string;
        bio: string;
    }>;
}

function toIdString(val: unknown): string {
    if (!val) return '';
    if (typeof val === 'string') return val;
    if (typeof val === 'object' && val !== null && '_id' in val) {
        return String((val as { _id: unknown })._id);
    }
    return String(val);
}

function safeImageUrl(raw: unknown): string {
    const str = typeof raw === 'string' ? raw.trim() : '';
    return str.startsWith('http') || str.startsWith('/') ? str : '';
}

function serializeArticle(doc: Record<string, unknown>): PublicArticleItem {
    const darsObj =
        doc.darsId && typeof doc.darsId === 'object' ? (doc.darsId as Record<string, unknown>) : null;
    const issueObj =
        doc.issueId && typeof doc.issueId === 'object' ? (doc.issueId as Record<string, unknown>) : null;
    const catObj =
        doc.categoryId && typeof doc.categoryId === 'object'
            ? (doc.categoryId as Record<string, unknown>)
            : null;
    const authorObj =
        doc.authorProfileId && typeof doc.authorProfileId === 'object'
            ? (doc.authorProfileId as Record<string, unknown>)
            : null;

    const extraCats = Array.isArray(doc.additionalCategoryIds)
        ? doc.additionalCategoryIds
              .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
              .map((c) => ({ name: String(c.nameMl || c.name || ''), slug: String(c.slug || '') }))
              .filter((c) => c.name)
        : [];

    return {
        _id: String(doc._id),
        title: String(doc.title || ''),
        subtitle: String(doc.subtitle || ''),
        slug: String(doc.slug || ''),
        excerpt: String(doc.excerpt || ''),
        content: String(doc.content || ''),
        contentHtml: String(doc.contentHtml || ''),
        coverImage: safeImageUrl(doc.coverImage),
        imageCaption: String(doc.imageCaption || ''),
        additionalImages: Array.isArray(doc.additionalImages)
            ? doc.additionalImages.map(safeImageUrl).filter(Boolean)
            : [],
        documentUrl: safeImageUrl(doc.documentUrl),
        documentType: String(doc.documentType || ''),
        category: catObj ? String(catObj.nameMl || catObj.name || doc.category || 'general') : String(doc.category || 'general'),
        categorySlug: catObj ? String(catObj.slug || '') : '',
        categoryId: catObj ? toIdString(catObj._id) : toIdString(doc.categoryId),
        additionalCategories: extraCats,
        language: String(doc.language || 'ml'),
        authorName: authorObj ? String(authorObj.name || doc.authorName || '') : String(doc.authorName || ''),
        authorPhoto: safeImageUrl(doc.authorPhoto) || (authorObj ? safeImageUrl(authorObj.photo) : ''),
        authorProfileId: authorObj ? toIdString(authorObj._id) : toIdString(doc.authorProfileId),
        authorSlug: authorObj ? String(authorObj.slug || '') : '',
        darsName: darsObj ? String(darsObj.name || '') : '',
        darsPlace: darsObj ? String(darsObj.place || '') : '',
        darsSlug: darsObj ? String(darsObj.slug || '') : '',
        darsId: darsObj ? toIdString(darsObj._id) : toIdString(doc.darsId),
        issueId: issueObj ? toIdString(issueObj._id) : toIdString(doc.issueId),
        issueTitle: issueObj ? String(issueObj.title || '') : '',
        issueSlug: issueObj ? String(issueObj.slug || '') : '',
        issueNumber: issueObj && typeof issueObj.issueNumber === 'number' ? issueObj.issueNumber : null,
        issueVolume: issueObj && typeof issueObj.volume === 'number' ? issueObj.volume : null,
        references: Array.isArray(doc.references) ? doc.references.map(String) : [],
        quotations: Array.isArray(doc.quotations) ? doc.quotations.map(String) : [],
        tags: Array.isArray(doc.tags) ? doc.tags.map(String) : [],
        isFeatured: Boolean(doc.isFeatured),
        isEditorsChoice: Boolean(doc.isEditorsChoice),
        isTrending: Boolean(doc.isTrending),
        readTimeMinutes: Number(doc.readTimeMinutes || 1),
        viewCount: Number(doc.viewCount || 0),
        publishedAt: doc.publishedAt ? new Date(doc.publishedAt as string | Date).toISOString() : null,
    };
}

function serializeIssue(row: Record<string, unknown>, articleCountOverride?: number): PublicIssueItem {
    return {
        _id: String(row._id),
        issueNumber: Number(row.issueNumber || 1),
        volume: Number(row.volume || 1),
        month: String(row.month || ''),
        year: Number(row.year || new Date().getFullYear()),
        title: String(row.title || ''),
        slug: String(row.slug || ''),
        description: String(row.description || ''),
        editorsNote: String(row.editorsNote || ''),
        coverImage: safeImageUrl(row.coverImage),
        pdfUrl: safeImageUrl(row.pdfUrl),
        publishedAt: row.publishedAt ? new Date(row.publishedAt as Date).toISOString() : null,
        articleCount:
            typeof articleCountOverride === 'number'
                ? articleCountOverride
                : Array.isArray(row.articleIds)
                ? row.articleIds.length
                : 0,
        sections: Array.isArray(row.sections) ? (row.sections as MagazineIssueSection[]) : [],
        pages: Array.isArray(row.pages) ? (row.pages as MagazineIssuePage[]) : [],
    };
}

export async function getMagazineSettings(): Promise<PublicMagazineSettings> {
    return cachedQuery('mag:settings', 120, async () => {
        const defaults: PublicMagazineSettings = {
            magazineName: 'SUHBA Digital Magazine',
            organizationName: "SUHBA — Students' Union of Suffa Dars Coordination",
            magazineLogo: '/logo.png',
            introduction:
                'സുഫ്ഫ ദർസ് വിദ്യാർത്ഥികളുടെയും പണ്ഡിതരുടെയും സർഗ്ഗാത്മകവും വൈജ്ഞാനികവുമായ രചനകളുടെ ഡിജിറ്റൽ മാഗസിൻ.',
            aboutContent:
                'കേരളത്തിലുടനീളമുള്ള 41-ലധികം സുഫ്ഫ ദർസ് സ്ഥാപനങ്ങളിലെ വിദ്യാർത്ഥികളുടെയും അധ്യാപകരുടെയും മലയാളം, അറബിക്, ഇംഗ്ലീഷ് രചനകൾ ഏകോപിപ്പിച്ച് പ്രസിദ്ധീകരിക്കുന്ന ഔദ്യോഗിക ഡിജിറ്റൽ മാഗസിൻ പ്ലാറ്റ്‌ഫോമാണ് SUHBA Digital Magazine.',
            newsletterEnabled: true,
            siteTitle: 'SUHBA - Islamic Excellence & Education | Jamia Nooriyya Arabiyya',
            siteDescription:
                'SUHBA at Jamia Nooriyya Arabiyya Pattikkad - Official Digital Magazine and Suffa Dars Directory.',
            footerText: '© Copyright 2026 - SUHBA. എല്ലാ അവകാശങ്ങളും നിക്ഷിപ്തം.',
            homepageSections: {
                showFeaturedIssue: true,
                showFeaturedArticle: true,
                showEditorsChoice: true,
                showTrending: true,
                showCategories: true,
                showPreviousIssues: true,
                showContributors: true,
                showAnnouncements: true,
            },
            editorialBoardMembers: [],
        };
        try {
            await dbConnect();
            const doc = await MagazineSettings.findOne({ key: 'default' }).lean();
            if (!doc) return defaults;
            return {
                magazineName: String(doc.magazineName || defaults.magazineName),
                organizationName: String(doc.organizationName || defaults.organizationName),
                magazineLogo: safeImageUrl(doc.magazineLogo) || '/logo.png',
                introduction: String(doc.introduction || defaults.introduction),
                aboutContent: String(doc.aboutContent || defaults.aboutContent),
                newsletterEnabled: doc.newsletterEnabled !== false,
                siteTitle: String(doc.siteTitle || defaults.siteTitle),
                siteDescription: String(doc.siteDescription || defaults.siteDescription),
                footerText: String(doc.footerText || defaults.footerText),
                homepageSections: {
                    showFeaturedIssue: doc.homepageSections?.showFeaturedIssue !== false,
                    showFeaturedArticle: doc.homepageSections?.showFeaturedArticle !== false,
                    showEditorsChoice: doc.homepageSections?.showEditorsChoice !== false,
                    showTrending: doc.homepageSections?.showTrending !== false,
                    showCategories: doc.homepageSections?.showCategories !== false,
                    showPreviousIssues: doc.homepageSections?.showPreviousIssues !== false,
                    showContributors: doc.homepageSections?.showContributors !== false,
                    showAnnouncements: doc.homepageSections?.showAnnouncements !== false,
                },
                editorialBoardMembers: Array.isArray(doc.editorialBoardMembers)
                    ? doc.editorialBoardMembers.map((m: Record<string, unknown>) => ({
                          name: String(m.name || ''),
                          role: String(m.role || ''),
                          darsName: String(m.darsName || ''),
                          photo: safeImageUrl(m.photo),
                          bio: String(m.bio || ''),
                      }))
                    : [],
            };
        } catch {
            return defaults;
        }
    });
}

export async function getPublicAnnouncements(limit = 4) {
    return cachedQuery(`pub:announcements:${limit}`, 60, async () => {
        try {
            await dbConnect();
            const rows = await Announcement.find({ isActive: true })
                .select('text link label')
                .sort({ priority: -1, createdAt: -1 })
                .limit(limit)
                .lean();
            return rows.map((r) => ({
                _id: String(r._id),
                text: String(r.text || ''),
                link: String(r.link || ''),
                label: String(r.label || 'New'),
            }));
        } catch {
            return [];
        }
    });
}

export async function getPublicDarsList(): Promise<PublicDarsItem[]> {
    return cachedQuery(
        'pub:dars:list',
        60,
        async () => {
            try {
                await dbConnect();
                const [rows, counts] = await Promise.all([
                    Dars.find({ isActive: true })
                        .select('serialNumber name slug darsCode place district usthadName phoneNumber image description')
                        .sort({ serialNumber: 1, name: 1 })
                        .lean(),
                    Article.aggregate([
                        { $match: { status: 'published', darsId: { $exists: true, $ne: null } } },
                        { $group: { _id: '$darsId', count: { $sum: 1 } } },
                    ]),
                ]);
                const countMap = new Map<string, number>();
                counts.forEach((c: { _id: unknown; count: number }) => countMap.set(String(c._id), c.count));

                const mapped = rows.map((row) => ({
                    _id: String(row._id),
                    serialNumber: typeof row.serialNumber === 'number' ? row.serialNumber : null,
                    name: String(row.name || ''),
                    slug: String(row.slug || ''),
                    darsCode: String(row.darsCode || ''),
                    place: String(row.place || ''),
                    district: String(row.district || ''),
                    usthadName: String(row.usthadName || ''),
                    phoneNumber: String(row.phoneNumber || ''),
                    image: safeImageUrl(row.image),
                    description: String(row.description || ''),
                    articleCount: countMap.get(String(row._id)) || 0,
                }));

                return mapped.sort((a, b) => {
                    const aNum = typeof a.serialNumber === 'number' ? a.serialNumber : Number.MAX_SAFE_INTEGER;
                    const bNum = typeof b.serialNumber === 'number' ? b.serialNumber : Number.MAX_SAFE_INTEGER;
                    if (aNum !== bNum) return aNum - bNum;
                    return a.name.localeCompare(b.name, 'ml');
                });
            } catch {
                return [];
            }
        },
        (res) => res.length > 0
    );
}

export async function getDarsBySlug(slug: string): Promise<{
    dars: PublicDarsItem | null;
    articles: PublicArticleItem[];
}> {
    return cachedQuery(`pub:dars:slug:${slug}`, 60, async () => {
        try {
            await dbConnect();
            const row = await Dars.findOne({ slug, isActive: true }).lean();
            if (!row) return { dars: null, articles: [] };
            const rawArticles = await Article.find({ darsId: row._id, status: 'published' })
                .select('-content -contentHtml')
                .populate('darsId', 'name place slug')
                .populate('issueId', 'title issueNumber volume slug')
                .populate('categoryId', 'name nameMl slug')
                .populate('authorProfileId', 'name slug photo designation')
                .sort({ publishedAt: -1 })
                .lean();
            return {
                dars: {
                    _id: String(row._id),
                    serialNumber: typeof row.serialNumber === 'number' ? row.serialNumber : null,
                    name: String(row.name || ''),
                    slug: String(row.slug || ''),
                    darsCode: String(row.darsCode || ''),
                    place: String(row.place || ''),
                    district: String(row.district || ''),
                    usthadName: String(row.usthadName || ''),
                    phoneNumber: String(row.phoneNumber || ''),
                    image: safeImageUrl(row.image),
                    description: String(row.description || ''),
                    articleCount: rawArticles.length,
                },
                articles: rawArticles.map((a) => serializeArticle(a as unknown as Record<string, unknown>)),
            };
        } catch {
            return { dars: null, articles: [] };
        }
    });
}

export async function getPublicCategories(): Promise<PublicCategoryItem[]> {
    return cachedQuery(
        'mag:categories',
        60,
        async () => {
            try {
                await dbConnect();
                await ensureDefaultCategories();
                const [cats, articles] = await Promise.all([
                    Category.find({ isActive: true }).sort({ order: 1, name: 1 }).lean(),
                    Article.find({ status: 'published' }).select('category categoryId additionalCategoryIds').lean(),
                ]);

                return cats.map((c) => {
                    const cId = String(c._id);
                    const count = articles.filter(
                        (a) =>
                            String(a.categoryId || '') === cId ||
                            (Array.isArray(a.additionalCategoryIds) &&
                                a.additionalCategoryIds.some((extra: unknown) => String(extra) === cId)) ||
                            String(a.category || '').toLowerCase() === String(c.slug || '').toLowerCase() ||
                            String(a.category || '').toLowerCase() === String(c.name || '').toLowerCase() ||
                            String(a.category || '') === String(c.nameMl || '')
                    ).length;
                    return {
                        _id: cId,
                        name: String(c.name || ''),
                        nameMl: String(c.nameMl || c.name || ''),
                        nameAr: String(c.nameAr || ''),
                        slug: String(c.slug || ''),
                        description: String(c.description || ''),
                        thumbnail: safeImageUrl(c.thumbnail),
                        icon: String(c.icon || ''),
                        order: Number(c.order || 0),
                        articleCount: count,
                    };
                });
            } catch {
                return [];
            }
        },
        (res) => res.length > 0
    );
}

export async function getCategoryBySlug(slug: string): Promise<{
    category: PublicCategoryItem | null;
    articles: PublicArticleItem[];
}> {
    return cachedQuery(`mag:category:slug:${slug}`, 60, async () => {
        try {
            await dbConnect();
            await ensureDefaultCategories();
            const cat = await Category.findOne({ slug, isActive: true }).lean();
            if (!cat) return { category: null, articles: [] };

            const rawArticles = await Article.find({
                status: 'published',
                $or: [
                    { categoryId: cat._id },
                    { additionalCategoryIds: cat._id },
                    { category: cat.slug },
                    { category: cat.name },
                    { category: cat.nameMl },
                ],
            })
                .select('-content -contentHtml')
                .populate('darsId', 'name place slug')
                .populate('issueId', 'title issueNumber volume slug')
                .populate('categoryId', 'name nameMl slug')
                .populate('authorProfileId', 'name slug photo designation')
                .sort({ publishedAt: -1 })
                .lean();

            return {
                category: {
                    _id: String(cat._id),
                    name: String(cat.name || ''),
                    nameMl: String(cat.nameMl || cat.name || ''),
                    nameAr: String(cat.nameAr || ''),
                    slug: String(cat.slug || ''),
                    description: String(cat.description || ''),
                    thumbnail: safeImageUrl(cat.thumbnail),
                    icon: String(cat.icon || ''),
                    order: Number(cat.order || 0),
                    articleCount: rawArticles.length,
                },
                articles: rawArticles.map((a) => serializeArticle(a as unknown as Record<string, unknown>)),
            };
        } catch {
            return { category: null, articles: [] };
        }
    });
}

export async function getPublicAuthors(): Promise<PublicAuthorItem[]> {
    return cachedQuery('mag:authors', 60, async () => {
        try {
            await dbConnect();
            const rows = await Author.find({ isActive: true })
                .populate('darsId', 'name slug')
                .sort({ isFeatured: -1, name: 1 })
                .lean();
            return rows.map((row) => {
                const darsObj =
                    row.darsId && typeof row.darsId === 'object'
                        ? (row.darsId as Record<string, unknown>)
                        : null;
                return {
                    _id: String(row._id),
                    name: String(row.name || ''),
                    slug: String(row.slug || ''),
                    bio: String(row.bio || ''),
                    photo: safeImageUrl(row.photo),
                    designation: String(row.designation || ''),
                    darsId: darsObj ? String(darsObj._id) : '',
                    darsName: darsObj ? String(darsObj.name || '') : '',
                    darsSlug: darsObj ? String(darsObj.slug || '') : '',
                    isFeatured: Boolean(row.isFeatured),
                };
            });
        } catch {
            return [];
        }
    });
}

export async function getAuthorBySlug(slug: string): Promise<{
    author: PublicAuthorItem | null;
    articles: PublicArticleItem[];
}> {
    return cachedQuery(`mag:author:slug:${slug}`, 60, async () => {
        try {
            await dbConnect();
            const row = await Author.findOne({ slug, isActive: true })
                .populate('darsId', 'name slug')
                .lean();
            if (!row) return { author: null, articles: [] };

            const darsObj =
                row.darsId && typeof row.darsId === 'object'
                    ? (row.darsId as Record<string, unknown>)
                    : null;
            const rawArticles = await Article.find({
                status: 'published',
                $or: [{ authorProfileId: row._id }, { authorName: row.name }],
            })
                .select('-content -contentHtml')
                .populate('darsId', 'name place slug')
                .populate('issueId', 'title issueNumber volume slug')
                .populate('categoryId', 'name nameMl slug')
                .populate('authorProfileId', 'name slug photo designation')
                .sort({ publishedAt: -1 })
                .lean();

            return {
                author: {
                    _id: String(row._id),
                    name: String(row.name || ''),
                    slug: String(row.slug || ''),
                    bio: String(row.bio || ''),
                    photo: safeImageUrl(row.photo),
                    designation: String(row.designation || ''),
                    darsId: darsObj ? String(darsObj._id) : '',
                    darsName: darsObj ? String(darsObj.name || '') : '',
                    darsSlug: darsObj ? String(darsObj.slug || '') : '',
                    isFeatured: Boolean(row.isFeatured),
                },
                articles: rawArticles.map((a) => serializeArticle(a as unknown as Record<string, unknown>)),
            };
        } catch {
            return { author: null, articles: [] };
        }
    });
}

export async function getPublishedIssues(): Promise<PublicIssueItem[]> {
    return cachedQuery('mag:issues', 60, async () => {
        try {
            await dbConnect();
            const rows = await Issue.find({ status: 'published' })
                .select('-pages -sections')
                .sort({ publishedAt: -1, volume: -1, issueNumber: -1 })
                .lean();
            return rows.map((row) => serializeIssue(row as unknown as Record<string, unknown>));
        } catch {
            return [];
        }
    });
}

export async function getCurrentPublishedIssue(): Promise<{
    issue: PublicIssueItem | null;
    articles: PublicArticleItem[];
}> {
    return cachedQuery('mag:current-issue', 60, async () => {
        try {
            await dbConnect();
            const latest = await Issue.findOne({ status: 'published' })
                .select('slug')
                .sort({ publishedAt: -1, volume: -1, issueNumber: -1 })
                .lean();
            if (!latest) return { issue: null, articles: [] };
            return getPublishedIssueBySlug(String(latest.slug));
        } catch {
            return { issue: null, articles: [] };
        }
    });
}

export async function getPublishedArticles(limit = 30): Promise<PublicArticleItem[]> {
    return cachedQuery(`mag:articles:list:${limit}`, 60, async () => {
        try {
            await dbConnect();
            const rows = await Article.find({ status: 'published' })
                .select('-content -contentHtml')
                .populate('darsId', 'name place slug')
                .populate('issueId', 'title issueNumber volume slug')
                .populate('categoryId', 'name nameMl slug')
                .populate('authorProfileId', 'name slug photo designation')
                .sort({ publishedAt: -1, createdAt: -1 })
                .limit(limit)
                .lean();
            return rows.map((r) => serializeArticle(r as unknown as Record<string, unknown>));
        } catch {
            return [];
        }
    });
}

export async function getPublishedIssueBySlug(slug: string): Promise<{
    issue: PublicIssueItem | null;
    articles: PublicArticleItem[];
    readerPages: MagazineIssuePage[];
}> {
    return cachedQuery(`mag:issue:slug:${slug}`, 60, async () => {
        try {
            await dbConnect();
            const issueRow = await Issue.findOne({ slug, status: 'published' }).lean();
            if (!issueRow) return { issue: null, articles: [], readerPages: [] };

            const orderedIds = Array.isArray(issueRow.articleIds)
                ? issueRow.articleIds.map((id: unknown) => String(id))
                : [];

            const rawArticles = await Article.find({
                status: 'published',
                $or: [{ issueId: issueRow._id }, { _id: { $in: issueRow.articleIds || [] } }],
            })
                .populate('darsId', 'name place slug')
                .populate('issueId', 'title issueNumber volume slug')
                .populate('categoryId', 'name nameMl slug')
                .populate('authorProfileId', 'name slug photo designation')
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

            const issue = serializeIssue(issueRow as unknown as Record<string, unknown>, serialized.length);
            const readerPages =
                issue.pages && issue.pages.length > 0
                    ? issue.pages
                    : buildDefaultPagesFromArticles(serialized, issue.title, issue.editorsNote);

            return { issue, articles: serialized, readerPages };
        } catch {
            return { issue: null, articles: [], readerPages: [] };
        }
    });
}

export async function getPublishedArticleBySlug(slug: string): Promise<{
    article: PublicArticleItem | null;
    translations: PublicTranslationItem[];
    prevArticle: { title: string; slug: string } | null;
    nextArticle: { title: string; slug: string } | null;
}> {
    return cachedQuery(`mag:article:slug:${slug}`, 60, async () => {
        try {
            await dbConnect();
            const row = await Article.findOne({ slug, status: 'published' })
                .populate('darsId', 'name place slug')
                .populate('issueId', 'title issueNumber volume slug articleIds')
                .populate('categoryId', 'name nameMl slug')
                .populate('authorProfileId', 'name slug photo designation')
                .lean();
            if (!row) return { article: null, translations: [], prevArticle: null, nextArticle: null };

            const article = serializeArticle(row as unknown as Record<string, unknown>);
            const rawTranslations = await ArticleTranslation.find({
                sourceArticleId: row._id,
                status: 'published',
            })
                .sort({ language: 1 })
                .lean();

            const translations: PublicTranslationItem[] = rawTranslations.map((t) => ({
                _id: String(t._id),
                language: t.language as 'ml' | 'ar' | 'en',
                title: String(t.title || ''),
                subtitle: String(t.subtitle || ''),
                excerpt: String(t.excerpt || ''),
                content: String(t.content || ''),
                contentHtml: String(t.contentHtml || ''),
                translatorName: String(t.translatorName || ''),
            }));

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

            return { article, translations, prevArticle, nextArticle };
        } catch {
            return { article: null, translations: [], prevArticle: null, nextArticle: null };
        }
    });
}
