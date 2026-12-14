import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { MagazineSettings } from '@/lib/models';
import { requireRole } from '@/lib/auth';
import { cleanString, sanitizeUrl } from '@/lib/validation';
import { recordAuditLog } from '@/lib/audit';
import { invalidateCachePrefixes } from '@/lib/server-cache';

export async function GET() {
    try {
        await dbConnect();
        let settings = await MagazineSettings.findOne({ key: 'default' }).lean();
        if (!settings) {
            const created = await MagazineSettings.create({ key: 'default' });
            settings = created.toObject();
        }
        return NextResponse.json({ success: true, data: settings });
    } catch (error) {
        console.error('Error fetching magazine settings:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch settings' }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    const session = await requireRole(['admin', 'chief_editor']);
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

        if (body?.magazineLogo !== undefined) {
            const logoCheck = sanitizeUrl(body.magazineLogo, true);
            if (!logoCheck.valid) return NextResponse.json({ success: false, error: 'Invalid logo URL' }, { status: 400 });
            update.magazineLogo = logoCheck.value;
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
            action: 'magazine_settings_updated',
            targetType: 'MagazineSettings',
            targetId: String(updated._id),
            details: updated.magazineName,
        });

        invalidateCachePrefixes(['mag:']);
        return NextResponse.json({ success: true, data: updated });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to update magazine settings' }, { status: 500 });
    }
}
