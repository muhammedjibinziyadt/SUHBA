import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import {
    Article,
    ArticleVersion,
    Author,
    Category,
    Dars,
    Issue,
    PdfImportLog,
} from '@/lib/models';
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

interface BulkItemInput {
    title?: string;
    subtitle?: string;
    category?: string;
    authorName?: string;
    darsNameRaw?: string;
    darsId?: string;
    content?: string;
    contentHtml?: string;
    excerpt?: string;
    language?: 'ml' | 'ar' | 'en';
    sourcePdfPage?: string;
    needsVerification?: boolean;
    verificationNote?: string;
    status?: 'draft' | 'published';
}

export async function GET() {
    const session = await requireCommitteePermission('articles');
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await dbConnect();
        const logs = await PdfImportLog.find({}).sort({ createdAt: -1 }).limit(30).lean();
        return NextResponse.json({ success: true, data: logs });
    } catch (error) {
        console.error('Error fetching PDF import logs:', error);
        return NextResponse.json({ success: false, error: 'Failed to load import logs' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await requireCommitteePermission('articles');
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const fileName = cleanString(body?.fileName, 180) || 'manual-import.pdf';
        const mediaCheck = sanitizeUrl(body?.mediaUrl, true);
        if (!mediaCheck.valid) {
            return NextResponse.json({ success: false, error: 'Invalid mediaUrl' }, { status: 400 });
        }

        const issueIdRaw = cleanString(body?.issueId, 60);
        const items: BulkItemInput[] = Array.isArray(body?.items) ? body.items : [];
        if (items.length === 0) {
            return NextResponse.json({ success: false, error: 'No articles provided for import' }, { status: 400 });
        }

        await dbConnect();
        const issue = issueIdRaw && isValidObjectId(issueIdRaw) ? await Issue.findById(issueIdRaw) : null;
        const canPublish = hasPermission(session, 'publish');

        const existingCategories = await Category.find({}).lean();
        const categoryMap = new Map<string, { _id: unknown; name: string; nameMl: string }>();
        for (const cat of existingCategories) {
            if (cat.nameMl) categoryMap.set(String(cat.nameMl).trim().toLowerCase(), { _id: cat._id, name: String(cat.name), nameMl: String(cat.nameMl) });
            if (cat.name) categoryMap.set(String(cat.name).trim().toLowerCase(), { _id: cat._id, name: String(cat.name), nameMl: String(cat.nameMl || cat.name) });
        }

        const existingDars = await Dars.find({}).select('_id name serialNumber').lean();

        let importedCount = 0;
        let draftCount = 0;
        let skippedDuplicates = 0;
        let failedCount = 0;
        let verificationCount = 0;
        const createdIds: string[] = [];
        const failedItems: Array<{ title: string; error: string }> = [];

        for (const raw of items) {
            const title = cleanString(raw?.title, 220);
            if (!title) {
                failedCount++;
                failedItems.push({ title: '(Untitled)', error: 'Missing title' });
                continue;
            }

            try {
                const dup = await Article.findOne({
                    title,
                    ...(issue ? { issueId: issue._id } : {}),
                })
                    .select('_id')
                    .lean();
                if (dup) {
                    skippedDuplicates++;
                    continue;
                }

                const catLabel = cleanString(raw?.category, 80) || 'General';
                let catEntry = categoryMap.get(catLabel.toLowerCase());
                if (!catEntry) {
                    const newCat = await Category.create({
                        name: catLabel,
                        nameMl: catLabel,
                        slug: slugify(catLabel, 'cat'),
                        description: `${catLabel} വിഭാഗത്തിലെ രചനകൾ`,
                        order: categoryMap.size + 1,
                        isActive: true,
                        createdAt: new Date(),
                        updatedAt: new Date(),
                    });
                    catEntry = { _id: newCat._id, name: catLabel, nameMl: catLabel };
                    categoryMap.set(catLabel.toLowerCase(), catEntry);
                }

                const authorName = cleanString(raw?.authorName, 120) || 'Not Provided';
                const darsNameRaw = cleanString(raw?.darsNameRaw, 180);
                let darsId: unknown =
                    raw?.darsId && isValidObjectId(raw.darsId) ? raw.darsId : undefined;
                if (!darsId && darsNameRaw) {
                    const matched = existingDars.find((d) =>
                        String(d.name || '').toLowerCase().includes(darsNameRaw.toLowerCase()) ||
                        darsNameRaw.toLowerCase().includes(String(d.name || '').toLowerCase().replace(' ദർസ്', '').trim())
                    );
                    if (matched) darsId = matched._id;
                }

                let authorProfileId: unknown = undefined;
                if (authorName && authorName !== 'Not Provided') {
                    let authorDoc = await Author.findOne({ name: authorName }).select('_id').lean();
                    if (!authorDoc) {
                        const createdAuthor = await Author.create({
                            name: authorName,
                            slug: slugify(authorName, 'author'),
                            designation: 'Student Writer',
                            darsId: darsId || undefined,
                            isActive: true,
                            createdAt: new Date(),
                        });
                        authorDoc = { _id: createdAuthor._id };
                    }
                    authorProfileId = authorDoc._id;
                }

                const content = cleanString(raw?.content, 60000) || '(ഉള്ളടക്കം ലഭ്യമല്ല — പരിശോധന ആവശ്യമാണ്)';
                const contentHtml =
                    typeof raw?.contentHtml === 'string' && raw.contentHtml.trim()
                        ? raw.contentHtml.slice(0, 80000)
                        : content
                              .split(/\n\n+/)
                              .map((p) => `<p>${p.trim().replace(/\n/g, '<br/>')}</p>`)
                              .join('\n');

                const needsVerification = Boolean(raw?.needsVerification) || authorName === 'Not Provided' || !darsId;
                const requestedStatus = raw?.status === 'published' ? 'published' : 'draft';
                const finalStatus = requestedStatus === 'published' && canPublish && !raw?.needsVerification ? 'published' : 'draft';

                const created = await Article.create({
                    title,
                    subtitle: cleanString(raw?.subtitle, 280),
                    slug: slugify(title, 'article'),
                    excerpt: cleanString(raw?.excerpt, 400) || content.slice(0, 180),
                    content,
                    contentHtml,
                    documentUrl: mediaCheck.value || '',
                    documentType: mediaCheck.value ? 'pdf' : '',
                    category: catEntry.nameMl || catEntry.name,
                    categoryId: catEntry._id,
                    language: ['ml', 'ar', 'en'].includes(String(raw?.language)) ? raw.language : 'ml',
                    authorProfileId,
                    authorName,
                    darsId,
                    darsNameRaw,
                    issueId: issue?._id,
                    sourcePdfPage: cleanString(raw?.sourcePdfPage, 40),
                    sourcePdfName: fileName,
                    needsVerification,
                    verificationNote: cleanString(raw?.verificationNote, 500),
                    currentVersion: 1,
                    status: finalStatus,
                    readTimeMinutes: estimateReadTimeMinutes(content),
                    publishedAt: finalStatus === 'published' ? issue?.publishedAt || new Date() : undefined,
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
                    note: `Imported from ${fileName}${created.sourcePdfPage ? ` (p.${created.sourcePdfPage})` : ''}`,
                    createdAt: new Date(),
                });

                createdIds.push(String(created._id));
                importedCount++;
                if (finalStatus === 'draft') draftCount++;
                if (needsVerification) verificationCount++;
            } catch (err) {
                failedCount++;
                failedItems.push({ title, error: err instanceof Error ? err.message : 'Insert error' });
            }
        }

        if (issue && createdIds.length > 0) {
            const publishedIds = await Article.find({ _id: { $in: createdIds }, status: 'published' }).distinct('_id');
            if (publishedIds.length > 0) {
                await Issue.findByIdAndUpdate(issue._id, {
                    $addToSet: { articleIds: { $each: publishedIds } },
                });
            }
        }

        const log = await PdfImportLog.create({
            fileName,
            mediaUrl: mediaCheck.value || '',
            issueId: issue?._id,
            issueTitle: issue?.title || '',
            totalDetected: items.length,
            importedCount,
            draftCount,
            skippedDuplicates,
            failedCount,
            verificationCount,
            details: { failedItems, createdCount: createdIds.length },
            importedById: session.sub,
            importedByName: session.name,
            createdAt: new Date(),
        });

        await recordAuditLog({
            session,
            action: 'pdf_bulk_import',
            targetType: 'PdfImportLog',
            targetId: String(log._id),
            details: `${fileName}: imported ${importedCount}, skipped ${skippedDuplicates}, failed ${failedCount}`,
        });

        invalidateCachePrefixes(['mag:', 'pub:dars']);
        revalidatePath('/magazine');
        revalidatePath('/magazine/articles');
        revalidatePath('/magazine/categories');
        revalidatePath('/magazine/authors');
        revalidatePath('/magazine/issues');

        return NextResponse.json({ success: true, data: log });
    } catch (error) {
        console.error('Bulk import error:', error);
        return NextResponse.json({ success: false, error: 'Bulk import failed' }, { status: 500 });
    }
}
