import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Author } from '@/lib/models';
import { requireRole } from '@/lib/auth';
import { cleanString, isValidObjectId, sanitizeUrl, slugify } from '@/lib/validation';
import { recordAuditLog } from '@/lib/audit';
import { invalidateCachePrefixes } from '@/lib/server-cache';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const showAll = searchParams.get('all') === 'true';

        if (showAll) {
            const session = await requireRole(['admin', 'chief_editor', 'editor', 'coordinator']);
            if (!session) {
                return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
            }
        }

        await dbConnect();
        const query = showAll ? {} : { isActive: true };
        const authors = await Author.find(query)
            .populate('darsId', 'name place slug')
            .sort({ isFeatured: -1, name: 1 })
            .lean();

        return NextResponse.json({ success: true, data: authors });
    } catch (error) {
        console.error('Error fetching authors:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch authors' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await requireRole(['admin', 'chief_editor', 'editor']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const name = cleanString(body?.name, 120);
        if (!name) {
            return NextResponse.json({ success: false, error: 'Author name is required' }, { status: 400 });
        }

        const photoCheck = sanitizeUrl(body?.photo, true);
        if (!photoCheck.valid) {
            return NextResponse.json({ success: false, error: 'Invalid photo URL' }, { status: 400 });
        }

        const darsId = cleanString(body?.darsId, 60);
        if (darsId && !isValidObjectId(darsId)) {
            return NextResponse.json({ success: false, error: 'Invalid darsId' }, { status: 400 });
        }

        await dbConnect();
        const created = await Author.create({
            name,
            slug: slugify(name, 'author'),
            bio: cleanString(body?.bio, 1000),
            photo: photoCheck.value,
            designation: cleanString(body?.designation, 120),
            darsId: darsId || undefined,
            isFeatured: Boolean(body?.isFeatured),
            isActive: body?.isActive !== false,
            createdAt: new Date(),
        });

        await recordAuditLog({
            session,
            action: 'author_created',
            targetType: 'Author',
            targetId: String(created._id),
            details: created.name,
        });

        invalidateCachePrefixes(['mag:']);
        return NextResponse.json({ success: true, data: created }, { status: 201 });
    } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : 'Failed to create author';
        return NextResponse.json({ success: false, error: msg }, { status: 400 });
    }
}
