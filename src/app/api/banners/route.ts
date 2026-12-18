import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { authorizeSuperAdmin } from '@/lib/auth';
import dbConnect from '@/lib/db';
import { Banner } from '@/lib/models';
import { cleanString, sanitizeUrl } from '@/lib/validation';
import { cachedQuery, invalidateCachePrefixes } from '@/lib/server-cache';
import { recordAuditLog } from '@/lib/audit';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const showAll = searchParams.get('all') === 'true';

        if (showAll) {
            const auth = await authorizeSuperAdmin();
            if (!auth.session) {
                return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: auth.errorStatus });
            }
            await dbConnect();
            const banners = await Banner.find({}).sort({ order: 1, createdAt: -1 }).lean();
            return NextResponse.json({ success: true, data: banners });
        }

        const banners = await cachedQuery('api:banners:public', 60, async () => {
            await dbConnect();
            const now = new Date();
            return Banner.find({
                isActive: true,
                $and: [
                    { $or: [{ startDate: { $exists: false } }, { startDate: null }, { startDate: { $lte: now } }] },
                    { $or: [{ endDate: { $exists: false } }, { endDate: null }, { endDate: { $gte: now } }] },
                ],
            })
                .select('imageUrl link title order')
                .sort({ order: 1, createdAt: -1 })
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
    const auth = await authorizeSuperAdmin();
    if (!auth.session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: auth.errorStatus });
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
            order: typeof body?.order === 'number' && Number.isFinite(body.order) ? body.order : 0,
            startDate: body?.startDate ? new Date(body.startDate) : undefined,
            endDate: body?.endDate ? new Date(body.endDate) : undefined,
            isActive: body?.isActive !== false,
            createdAt: new Date(),
        });

        await recordAuditLog({
            session: auth.session,
            action: 'banner_created',
            targetType: 'Banner',
            targetId: String(newBanner._id),
            details: title || imageCheck.value,
        });

        invalidateCachePrefixes(['pub:home:banners', 'api:banners']);
        revalidatePath('/');
        return NextResponse.json({ success: true, data: newBanner }, { status: 201 });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed' }, { status: 400 });
    }
}
