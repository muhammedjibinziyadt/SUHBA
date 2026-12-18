import { NextResponse } from 'next/server';
import { requireCommitteePermission } from '@/lib/auth';
import dbConnect from '@/lib/db';
import { CoreMember } from '@/lib/models';
import { INITIAL_CORE_MEMBERS } from '@/data/seed-data';
import { cleanString, sanitizeUrl } from '@/lib/validation';
import { invalidateCachePrefixes } from '@/lib/server-cache';

const ALLOWED_CATEGORIES = new Set(['leadership', 'secretaries', 'coordinators']);

function parseCoreMemberPayload(body: Record<string, unknown>) {
    const name = cleanString(body?.name, 120);
    const role = cleanString(body?.role, 120);
    const category = cleanString(body?.category, 40);

    if (!name || !role || !ALLOWED_CATEGORIES.has(category)) {
        return { error: 'Valid name, role, and category are required' };
    }

    const imageCheck = sanitizeUrl(body?.image, true);
    if (!imageCheck.valid) {
        return { error: 'Invalid image URL' };
    }

    const responsibilities = Array.isArray(body?.responsibilities)
        ? body.responsibilities.map((item) => cleanString(item, 120)).filter(Boolean)
        : [];

    const priority = typeof body?.priority === 'number' && Number.isFinite(body.priority) ? body.priority : 0;

    return {
        data: {
            name,
            role,
            category,
            department: cleanString(body?.department, 120),
            year: cleanString(body?.year, 60),
            image: imageCheck.value,
            bio: cleanString(body?.bio, 1000),
            location: cleanString(body?.location, 120),
            phone: cleanString(body?.phone, 30),
            responsibilities,
            color: cleanString(body?.color, 80) || 'from-blue-500 to-indigo-600',
            priority,
        },
    };
}

export async function GET() {
    try {
        await dbConnect();
        const count = await CoreMember.countDocuments();
        if (count === 0) {
            await CoreMember.insertMany(INITIAL_CORE_MEMBERS);
        }

        const members = await CoreMember.find({}).sort({ priority: -1, createdAt: 1 }).lean();
        return NextResponse.json({ success: true, data: members });
    } catch (error) {
        console.error('Error fetching core members:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch core members' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await requireCommitteePermission('site_content');
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await dbConnect();
        const body = (await req.json()) as Record<string, unknown>;
        const parsed = parseCoreMemberPayload(body);

        if ('error' in parsed) {
            return NextResponse.json({ success: false, error: parsed.error }, { status: 400 });
        }

        const newMember = await CoreMember.create({
            ...parsed.data,
            createdAt: new Date(),
        });
        invalidateCachePrefixes(['pub:core:members']);
        return NextResponse.json({ success: true, data: newMember }, { status: 201 });
    } catch (error) {
        console.error('Error creating core member:', error);
        return NextResponse.json({ success: false, error: 'Failed to create core member' }, { status: 400 });
    }
}
