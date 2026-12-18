import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import { SitePage } from '@/lib/models';
import { authorizeSuperAdmin } from '@/lib/auth';
import { cleanString, sanitizeUrl, slugify } from '@/lib/validation';
import { recordAuditLog } from '@/lib/audit';
import { BUILTIN_PAGES_SEED } from '@/lib/website-cms';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const showAll = searchParams.get('all') === 'true';

        if (showAll) {
            const auth = await authorizeSuperAdmin();
            if (!auth.session) {
                return NextResponse.json(
                    { success: false, error: auth.errorStatus === 401 ? 'Unauthorized' : 'Forbidden' },
                    { status: auth.errorStatus }
                );
            }
        }

        await dbConnect();
        if (showAll) {
            const count = await SitePage.countDocuments();
            if (count === 0) {
                await SitePage.insertMany(
                    BUILTIN_PAGES_SEED.map((p) => ({
                        ...p,
                        contentHtml: '',
                        createdAt: new Date(),
                        updatedAt: new Date(),
                    }))
                );
            }
        }

        const query = showAll ? {} : { status: 'published', isVisible: true };
        const pages = await SitePage.find(query).sort({ pageType: 1, title: 1 }).lean();
        return NextResponse.json({ success: true, data: pages });
    } catch (error) {
        console.error('Error fetching pages:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch pages' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const auth = await authorizeSuperAdmin();
    if (!auth.session) {
        return NextResponse.json(
            { success: false, error: auth.errorStatus === 401 ? 'Unauthorized' : 'Forbidden' },
            { status: auth.errorStatus }
        );
    }

    try {
        const body = await req.json();
        const title = cleanString(body?.title, 160);
        if (!title) {
            return NextResponse.json({ success: false, error: 'Page title is required' }, { status: 400 });
        }

        const rawSlug = cleanString(body?.slug, 100).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
        const slug = rawSlug || slugify(title, 'page');
        const imgCheck = sanitizeUrl(body?.featuredImage, true);
        if (!imgCheck.valid) {
            return NextResponse.json({ success: false, error: 'Invalid image URL' }, { status: 400 });
        }

        await dbConnect();
        const existing = await SitePage.findOne({ slug }).lean();
        if (existing) {
            return NextResponse.json({ success: false, error: 'A page with this slug already exists' }, { status: 409 });
        }

        const created = await SitePage.create({
            title,
            slug,
            pageType: body?.pageType === 'builtin' ? 'builtin' : 'custom',
            contentHtml: typeof body?.contentHtml === 'string' ? body.contentHtml.slice(0, 120000) : '',
            featuredImage: imgCheck.value,
            seoTitle: cleanString(body?.seoTitle, 160),
            metaDescription: cleanString(body?.metaDescription, 320),
            isVisible: body?.isVisible !== false,
            status: body?.status === 'published' ? 'published' : 'draft',
            createdAt: new Date(),
            updatedAt: new Date(),
        });

        await recordAuditLog({
            session: auth.session,
            action: 'page_created',
            targetType: 'SitePage',
            targetId: String(created._id),
            details: `${created.title} (${created.status})`,
        });

        revalidatePath(`/pages/${created.slug}`);
        revalidatePath(`/${created.slug}`);
        return NextResponse.json({ success: true, data: created }, { status: 201 });
    } catch (error) {
        console.error('Error creating page:', error);
        return NextResponse.json({ success: false, error: 'Failed to create page' }, { status: 500 });
    }
}
