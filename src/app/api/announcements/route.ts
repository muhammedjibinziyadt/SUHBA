import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { authorizeSuperAdmin } from '@/lib/auth';
import dbConnect from '@/lib/db';
import { Announcement } from '@/lib/models';
import { cleanString, sanitizeUrl } from '@/lib/validation';
import { cachedQuery, invalidateCachePrefixes } from '@/lib/server-cache';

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
            const announcements = await Announcement.find({})
                .sort({ priority: -1, createdAt: -1 })
                .lean();
            return NextResponse.json({ success: true, data: announcements });
        }

        const announcements = await cachedQuery('api:announcements:public', 60, async () => {
            await dbConnect();
            return Announcement.find({ isActive: true })
                .select('text link label priority')
                .sort({ priority: -1, createdAt: -1 })
                .lean();
        });

        return NextResponse.json({ success: true, data: announcements });
    } catch (error) {
        console.error('Error fetching announcements:', error);
        const { searchParams } = new URL(req.url);
        if (searchParams.get('all') !== 'true') {
            return NextResponse.json({ success: true, data: [] });
        }
        return NextResponse.json({ success: false, error: 'Failed to fetch announcements' }, { status: 500 });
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

        const text = cleanString(body?.text, 500);
        if (!text) {
            return NextResponse.json({ success: false, error: 'Announcement text is required' }, { status: 400 });
        }

        const linkCheck = sanitizeUrl(body?.link, true);
        if (!linkCheck.valid) {
            return NextResponse.json({ success: false, error: 'Invalid link URL' }, { status: 400 });
        }

        const label = cleanString(body?.label, 30) || 'New';
        const priority = typeof body?.priority === 'number' && Number.isFinite(body.priority) ? body.priority : 0;

        const newAnnouncement = await Announcement.create({
            text,
            link: linkCheck.value || undefined,
            label,
            priority,
            isActive: true,
            createdAt: new Date(),
        });

        invalidateCachePrefixes(['pub:announcements', 'api:announcements']);
        revalidatePath('/', 'layout');
        return NextResponse.json({ success: true, data: newAnnouncement }, { status: 201 });
    } catch (error) {
        console.error('Error creating announcement:', error);
        return NextResponse.json({ success: false, error: 'Failed to create announcement' }, { status: 400 });
    }
}
