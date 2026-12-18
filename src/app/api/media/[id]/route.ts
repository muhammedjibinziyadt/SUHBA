import crypto from 'crypto';
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Article, Issue, MediaAsset } from '@/lib/models';
import { hasPermission, requireCommitteePermission } from '@/lib/auth';
import { isValidObjectId } from '@/lib/validation';
import { recordAuditLog } from '@/lib/audit';

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await requireCommitteePermission('media');
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid asset ID' }, { status: 400 });
        }

        const { searchParams } = new URL(req.url);
        const force = searchParams.get('force') === 'true';

        await dbConnect();
        const asset = await MediaAsset.findById(id);
        if (!asset) {
            return NextResponse.json({ success: false, error: 'Asset not found' }, { status: 404 });
        }

        const publishedIssue = await Issue.findOne({
            status: 'published',
            $or: [
                { coverImage: asset.url },
                { pdfUrl: asset.url },
                { 'pages.blocks.mediaUrl': asset.url },
            ],
        }).select('title');

        const publishedArticle = await Article.findOne({
            status: 'published',
            $or: [{ coverImage: asset.url }, { documentUrl: asset.url }, { additionalImages: asset.url }],
        }).select('title');

        if ((publishedIssue || publishedArticle) && !force) {
            return NextResponse.json(
                {
                    success: false,
                    inUse: true,
                    error: `Asset is used by published content (${publishedIssue?.title || publishedArticle?.title}). Confirm force delete with Chief Editor / Admin authorization.`,
                },
                { status: 409 }
            );
        }

        if (force && !hasPermission(session, 'publish')) {
            return NextResponse.json(
                { success: false, error: 'Only Admin or Chief Editor can force-delete a published asset.' },
                { status: 403 }
            );
        }

        // Best-effort Cloudinary removal
        const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
        const apiKey = process.env.CLOUDINARY_API_KEY;
        const apiSecret = process.env.CLOUDINARY_API_SECRET;
        if (cloudName && apiKey && apiSecret && asset.publicId) {
            try {
                const timestamp = Math.floor(Date.now() / 1000).toString();
                const signature = crypto
                    .createHash('sha1')
                    .update(`public_id=${asset.publicId}&timestamp=${timestamp}${apiSecret}`)
                    .digest('hex');

                const form = new FormData();
                form.append('public_id', asset.publicId);
                form.append('api_key', apiKey);
                form.append('timestamp', timestamp);
                form.append('signature', signature);
                await fetch(
                    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${asset.resourceType === 'raw' ? 'raw' : 'image'}/destroy`,
                    { method: 'POST', body: form }
                );
            } catch {
                // Non-blocking remote cleanup
            }
        }

        await asset.deleteOne();
        await recordAuditLog({
            session,
            action: force ? 'media_force_deleted' : 'media_deleted',
            targetType: 'MediaAsset',
            targetId: id,
            details: asset.filename || asset.url,
        });

        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to delete asset' }, { status: 500 });
    }
}
