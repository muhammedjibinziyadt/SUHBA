import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Dars } from '@/lib/models';
import { requireRole } from '@/lib/auth';
import { cleanString, isValidObjectId, sanitizeUrl, slugify } from '@/lib/validation';
import { invalidateCachePrefixes } from '@/lib/server-cache';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const showAll = searchParams.get('all') === 'true';

        if (showAll) {
            const session = await requireRole(['admin', 'editor', 'coordinator']);
            if (!session) {
                return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
            }
        }

        await dbConnect();
        const query = showAll ? {} : { isActive: true };
        const items = await Dars.find(query).sort({ name: 1 }).lean();
        return NextResponse.json({ success: true, data: items });
    } catch (error) {
        console.error('Error fetching Dars:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch Dars list' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await requireRole(['admin']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const name = cleanString(body?.name, 140);
        if (!name) {
            return NextResponse.json({ success: false, error: 'Dars name is required' }, { status: 400 });
        }

        const coordinatorId = cleanString(body?.coordinatorId, 60);
        if (coordinatorId && !isValidObjectId(coordinatorId)) {
            return NextResponse.json({ success: false, error: 'Invalid coordinatorId' }, { status: 400 });
        }

        const imageCheck = sanitizeUrl(body?.image, true);
        if (!imageCheck.valid) {
            return NextResponse.json({ success: false, error: 'Invalid image URL' }, { status: 400 });
        }

        await dbConnect();
        const created = await Dars.create({
            name,
            slug: slugify(name, 'dars'),
            place: cleanString(body?.place, 120),
            district: cleanString(body?.district, 120),
            usthadName: cleanString(body?.usthadName, 120),
            phoneNumber: cleanString(body?.phoneNumber, 40),
            image: imageCheck.value,
            description: cleanString(body?.description, 1000),
            coordinatorId: coordinatorId || undefined,
            isActive: body?.isActive !== false,
            createdAt: new Date(),
        });

        invalidateCachePrefixes(['pub:dars', 'mag:']);
        return NextResponse.json({ success: true, data: created }, { status: 201 });
    } catch (error: unknown) {
        console.error('Error creating Dars:', error);
        const msg = error instanceof Error ? error.message : 'Failed to create Dars';
        return NextResponse.json({ success: false, error: msg }, { status: 400 });
    }
}
