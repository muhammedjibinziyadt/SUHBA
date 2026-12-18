import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { authorizeSuperAdmin } from '@/lib/auth';
import dbConnect from '@/lib/db';
import { CoreMember } from '@/lib/models';
import { INITIAL_CORE_MEMBERS } from '@/data/seed-data';
import { cleanString, sanitizeUrl } from '@/lib/validation';
import { invalidateCachePrefixes } from '@/lib/server-cache';
import { recordAuditLog } from '@/lib/audit';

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
            isActive: body?.isActive !== false,
        },
    };
}

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const showAll = searchParams.get('all') === 'true';
        if (showAll) {
            const auth = await authorizeSuperAdmin();
            if (!auth.session) {
                return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: auth.errorStatus });
            }
        }
        await dbConnect();
        const count = await CoreMember.countDocuments();
        if (count === 0) {
            await CoreMember.insertMany(INITIAL_CORE_MEMBERS);
        }

        const query = showAll ? {} : { isActive: { $ne: false } };
        const members = await CoreMember.find(query).sort({ priority: -1, createdAt: 1 }).lean();
        return NextResponse.json({ success: true, data: members });
    } catch (error) {
        console.error('Error fetching core members:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch core members' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const auth = await authorizeSuperAdmin();
    if (!auth.session) {
        return NextResponse.json(
            { success: false, error: auth.errorStatus === 401 ? 'Unauthorized' : 'Forbidden: Super Admin access required' },
            { status: auth.errorStatus }
        );
    }
    const session = auth.session;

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
        await recordAuditLog({
            session,
            action: 'core_member_created',
            targetType: 'CoreMember',
            targetId: String(newMember._id),
            details: newMember.name,
        });
        invalidateCachePrefixes(['pub:core:members']);
        revalidatePath('/core');
        revalidatePath('/');
        return NextResponse.json({ success: true, data: newMember }, { status: 201 });
    } catch (error) {
        console.error('Error creating core member:', error);
        return NextResponse.json({ success: false, error: 'Failed to create core member' }, { status: 400 });
    }
}
