import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import { Category } from '@/lib/models';
import { requireCommitteePermission } from '@/lib/auth';
import { ensureDefaultCategories } from '@/lib/default-categories';
import { cleanString, sanitizeUrl, slugify } from '@/lib/validation';
import { recordAuditLog } from '@/lib/audit';
import { invalidateCachePrefixes } from '@/lib/server-cache';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const showAll = searchParams.get('all') === 'true';

        if (showAll) {
            const session = await requireCommitteePermission('categories');
            if (!session) {
                return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
            }
        }

        await dbConnect();
        await ensureDefaultCategories();

        const query = showAll ? {} : { isActive: true };
        const categories = await Category.find(query).sort({ order: 1, name: 1 }).lean();
        return NextResponse.json({ success: true, data: categories });
    } catch (error) {
        console.error('Error fetching categories:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch categories' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await requireCommitteePermission('categories');
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const name = cleanString(body?.name, 80);
        const nameMl = cleanString(body?.nameMl, 100);
        const nameAr = cleanString(body?.nameAr, 100);
        if (!name && !nameMl) {
            return NextResponse.json({ success: false, error: 'Category name is required' }, { status: 400 });
        }

        const thumbCheck = sanitizeUrl(body?.thumbnail, true);
        if (!thumbCheck.valid) {
            return NextResponse.json({ success: false, error: 'Invalid thumbnail URL' }, { status: 400 });
        }

        await dbConnect();
        const now = new Date();
        const created = await Category.create({
            name: name || nameMl,
            nameMl,
            nameAr,
            slug: slugify(name || nameMl, 'category'),
            description: cleanString(body?.description, 300),
            thumbnail: thumbCheck.value,
            icon: cleanString(body?.icon, 40),
            order: Number(body?.order) || 0,
            isActive: body?.isActive !== false,
            createdAt: now,
            updatedAt: now,
        });

        await recordAuditLog({
            session,
            action: 'category_created',
            targetType: 'Category',
            targetId: String(created._id),
            details: created.nameMl || created.name,
        });

        invalidateCachePrefixes(['mag:']);
        revalidatePath('/magazine');
        revalidatePath('/magazine/categories');
        return NextResponse.json({ success: true, data: created }, { status: 201 });
    } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : 'Failed to create category';
        return NextResponse.json({ success: false, error: msg }, { status: 400 });
    }
}
