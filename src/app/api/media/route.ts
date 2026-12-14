import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Article, Issue, MediaAsset } from '@/lib/models';
import { requireRole } from '@/lib/auth';
import { cleanString } from '@/lib/validation';

export async function GET(req: Request) {
    const session = await requireRole(['admin', 'chief_editor', 'editor', 'coordinator']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const category = cleanString(searchParams.get('category'), 30);
        const q = cleanString(searchParams.get('q'), 80);

        const query: Record<string, unknown> = {};
        if (category && category !== 'all') query.category = category;
        if (q) {
            query.filename = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        }

        await dbConnect();
        const [assets, issues, articles] = await Promise.all([
            MediaAsset.find(query).sort({ createdAt: -1 }).limit(200).lean(),
            Issue.find({}).select('title status coverImage pdfUrl pages').lean(),
            Article.find({}).select('title status coverImage documentUrl additionalImages').lean(),
        ]);

        const enriched = assets.map((asset) => {
            const url = String(asset.url);
            const usedInIssues = issues
                .filter(
                    (iss) =>
                        iss.coverImage === url ||
                        iss.pdfUrl === url ||
                        (Array.isArray(iss.pages) &&
                            iss.pages.some(
                                (p: { blocks?: Array<{ mediaUrl?: string }> }) =>
                                    Array.isArray(p.blocks) && p.blocks.some((b) => b.mediaUrl === url)
                            ))
                )
                .map((iss) => ({ _id: String(iss._id), title: iss.title, status: iss.status }));

            const usedInArticles = articles
                .filter(
                    (art) =>
                        art.coverImage === url ||
                        art.documentUrl === url ||
                        (Array.isArray(art.additionalImages) && art.additionalImages.includes(url))
                )
                .map((art) => ({ _id: String(art._id), title: art.title, status: art.status }));

            return {
                ...asset,
                usedInIssues,
                usedInArticles,
            };
        });

        return NextResponse.json({ success: true, data: enriched });
    } catch (error) {
        console.error('Error loading media library:', error);
        return NextResponse.json({ success: false, error: 'Failed to load media library' }, { status: 500 });
    }
}
