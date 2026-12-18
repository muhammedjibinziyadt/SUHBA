import { NextResponse } from 'next/server';
import { getSession, hasPermission, requireCommitteePermission } from '@/lib/auth';
import dbConnect from '@/lib/db';
import { Banner } from '@/lib/models';
import { cleanString, sanitizeUrl } from '@/lib/validation';
import { cachedQuery, invalidateCachePrefixes } from '@/lib/server-cache';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const showAll = searchParams.get('all') === 'true';

        if (showAll) {
            const session = await getSession();
            if (!session || (!hasPermission(session, 'site_content') && !hasPermission(session, 'media'))) {
                return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
            }
            await dbConnect();
            const banners = await Banner.find({}).sort({ createdAt: -1 }).lean();
            return NextResponse.json({ success: true, data: banners });
        }

        const banners = await cachedQuery('api:banners:public', 60, async () => {
            await dbConnect();
            return Banner.find({ isActive: true })
                .select('imageUrl link title')
                .sort({ createdAt: -1 })
                .lean();
        });

        return NextResponse.json({ success: true, data: banners });
    } catch (error) {
        console.error('Error fetching banners:', error);
        const { searchParams } = new URL(req.url);
        if (searchParams.get('all') !== 'true') {
            return NextResponse.json({ success: true, data: [] });
        }
        return NextResponse.json({ success: false, error: 'Failed' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await requireCommitteePermission('site_content');
    const mediaSession = session || (await requireCommitteePermission('media'));
    if (!mediaSession) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await dbConnect();
        const body = await req.json();

        const imageCheck = sanitizeUrl(body?.imageUrl, false);
        if (!imageCheck.valid || !imageCheck.value) {
            return NextResponse.json({ success: false, error: 'Valid imageUrl is required' }, { status: 400 });
        }

        const linkCheck = sanitizeUrl(body?.link, true);
        if (!linkCheck.valid) {
            return NextResponse.json({ success: false, error: 'Invalid link URL' }, { status: 400 });
        }

        const title = cleanString(body?.title, 200);

        const newBanner = await Banner.create({
            imageUrl: imageCheck.value,
            link: linkCheck.value || undefined,
            title: title || undefined,
            isActive: true,
            createdAt: new Date(),
        });

        invalidateCachePrefixes(['pub:home:banners', 'api:banners']);
        return NextResponse.json({ success: true, data: newBanner }, { status: 201 });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed' }, { status: 400 });
    }
}
