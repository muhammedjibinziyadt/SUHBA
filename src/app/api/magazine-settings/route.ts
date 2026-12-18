import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import { MagazineSettings } from '@/lib/models';
import { requireCommitteePermission } from '@/lib/auth';
import { cleanString, sanitizeUrl } from '@/lib/validation';
import { recordAuditLog } from '@/lib/audit';
import { invalidateCachePrefixes } from '@/lib/server-cache';
import { normalizeSiteSocialContact } from '@/lib/site-settings';

export async function GET() {
    try {
        await dbConnect();
        let settings = await MagazineSettings.findOne({ key: 'default' }).lean();
        if (!settings) {
            const created = await MagazineSettings.create({ key: 'default' });
            settings = created.toObject();
        }
        const normalizedSocial = normalizeSiteSocialContact(settings as Record<string, unknown>);
        return NextResponse.json({
            success: true,
            data: {
                ...settings,
                contactEmail: normalizedSocial.contactEmail,
                socialLinks: normalizedSocial.socialLinks,
            },
        });
    } catch (error) {
        console.error('Error fetching magazine settings:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch settings' }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    const session = await requireCommitteePermission('settings');
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const update: Record<string, unknown> = { updatedAt: new Date() };

        if (body?.magazineName !== undefined) update.magazineName = cleanString(body.magazineName, 140);
        if (body?.organizationName !== undefined) update.organizationName = cleanString(body.organizationName, 180);
        if (body?.introduction !== undefined) update.introduction = cleanString(body.introduction, 1000);
        if (body?.aboutContent !== undefined) update.aboutContent = cleanString(body.aboutContent, 5000);
        if (typeof body?.newsletterEnabled === 'boolean') update.newsletterEnabled = body.newsletterEnabled;
        if (body?.siteTitle !== undefined) update.siteTitle = cleanString(body.siteTitle, 160);
        if (body?.siteDescription !== undefined) update.siteDescription = cleanString(body.siteDescription, 320);
        if (body?.footerText !== undefined) update.footerText = cleanString(body.footerText, 240);

        if (body?.contactEmail !== undefined) {
            const email = cleanString(body.contactEmail, 160);
            if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                return NextResponse.json({ success: false, error: 'Invalid contact email address' }, { status: 400 });
            }
            update.contactEmail = email;
        }

        if (Array.isArray(body?.socialLinks)) {
            const parsedSocials: { platform: string; label: string; url: string; enabled: boolean }[] = [];
            for (const item of body.socialLinks) {
                const obj = (item || {}) as Record<string, unknown>;
                const platform = cleanString(obj.platform, 40).toLowerCase();
                const label = cleanString(obj.label, 60) || platform;
                const urlCheck = sanitizeUrl(obj.url, true);
                if (!urlCheck.valid) {
                    return NextResponse.json(
                        { success: false, error: `Invalid social URL for ${label || 'platform'}` },
                        { status: 400 }
                    );
                }
                if (platform || label) {
                    parsedSocials.push({
                        platform: platform || label.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                        label: label || platform,
                        url: urlCheck.value,
                        enabled: obj.enabled !== false,
                    });
                }
            }
            update.socialLinks = parsedSocials;
        }

        if (Array.isArray(body?.seoKeywords)) {
            update.seoKeywords = body.seoKeywords.map((k: unknown) => cleanString(k, 60)).filter(Boolean);
        }

        if (body?.ogImage !== undefined) {
            const ogCheck = sanitizeUrl(body.ogImage, true);
            if (!ogCheck.valid) return NextResponse.json({ success: false, error: 'Invalid OG image URL' }, { status: 400 });
            update.ogImage = ogCheck.value;
        }

        if (body?.magazineLogo !== undefined) {
            const logoCheck = sanitizeUrl(body.magazineLogo, true);
            if (!logoCheck.valid) return NextResponse.json({ success: false, error: 'Invalid logo URL' }, { status: 400 });
            update.magazineLogo = logoCheck.value;
        }

        if (Array.isArray(body?.navigationMenus)) {
            update.navigationMenus = body.navigationMenus
                .map((n: Record<string, unknown>) => ({
                    label: cleanString(n?.label, 60),
                    href: sanitizeUrl(n?.href, false).value,
                    isActive: n?.isActive !== false,
                }))
                .filter((n: { label: string; href: string }) => n.label && n.href);
        }

        if (body?.homepageSections && typeof body.homepageSections === 'object') {
            const hs = body.homepageSections as Record<string, unknown>;
            update.homepageSections = {
                showFeaturedIssue: hs.showFeaturedIssue !== false,
                showFeaturedArticle: hs.showFeaturedArticle !== false,
                showEditorsChoice: hs.showEditorsChoice !== false,
                showTrending: hs.showTrending !== false,
                showCategories: hs.showCategories !== false,
                showPreviousIssues: hs.showPreviousIssues !== false,
                showContributors: hs.showContributors !== false,
                showAnnouncements: hs.showAnnouncements !== false,
            };
        }

        if (Array.isArray(body?.editorialBoardMembers)) {
            update.editorialBoardMembers = body.editorialBoardMembers
                .map((m: Record<string, unknown>) => ({
                    name: cleanString(m?.name, 120),
                    role: cleanString(m?.role, 120),
                    darsName: cleanString(m?.darsName, 140),
                    photo: sanitizeUrl(m?.photo, true).value,
                    bio: cleanString(m?.bio, 400),
                }))
                .filter((m: { name: string; role: string }) => m.name && m.role);
        }

        await dbConnect();
        const updated = await MagazineSettings.findOneAndUpdate(
            { key: 'default' },
            { $set: update },
            { upsert: true, new: true }
        );

        await recordAuditLog({
            session,
            action: 'website_settings_updated',
            targetType: 'MagazineSettings',
            targetId: String(updated._id),
            details: updated.magazineName,
        });

        invalidateCachePrefixes(['mag:']);
        revalidatePath('/', 'layout');
        revalidatePath('/');
        revalidatePath('/contact');
        revalidatePath('/magazine');
        revalidatePath('/magazine/about');
        revalidatePath('/magazine/editorial-board');
        return NextResponse.json({ success: true, data: updated });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to update magazine settings' }, { status: 500 });
    }
}
