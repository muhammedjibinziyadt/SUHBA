import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import { Dars } from '@/lib/models';
import { authorizeSuperAdmin } from '@/lib/auth';
import { cleanString, isValidObjectId, sanitizeUrl, slugify } from '@/lib/validation';
import { recordAuditLog } from '@/lib/audit';
import { invalidateCachePrefixes } from '@/lib/server-cache';

function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const showAll = searchParams.get('all') === 'true';
        const q = cleanString(searchParams.get('q'), 120);
        const sortBy = searchParams.get('sort') === 'name' ? 'name' : 'serial';

        if (showAll) {
            const auth = await authorizeSuperAdmin();
            if (!auth.session) {
                return NextResponse.json(
                    { success: false, error: auth.errorStatus === 401 ? 'Unauthorized' : 'Forbidden: Super Admin access required' },
                    { status: auth.errorStatus }
                );
            }
        }

        await dbConnect();
        const query: Record<string, unknown> = showAll ? {} : { isActive: true };

        if (q) {
            const safeRegex = new RegExp(escapeRegex(q), 'i');
            const orConditions: Record<string, unknown>[] = [
                { name: safeRegex },
                { usthadName: safeRegex },
                { phoneNumber: safeRegex },
                { place: safeRegex },
                { district: safeRegex },
            ];
            const digitsOnly = q.replace(/\D/g, '');
            if (digitsOnly.length >= 2) {
                const spacedDigitsRegex = new RegExp(digitsOnly.split('').join('\\s*'));
                orConditions.push({ phoneNumber: spacedDigitsRegex });
            }
            if (/^\d+$/.test(q)) {
                orConditions.push({ serialNumber: Number(q) });
            }
            query.$or = orConditions;
        }

        const items = await Dars.find(query)
            .sort(sortBy === 'name' ? { name: 1 } : { serialNumber: 1, name: 1 })
            .lean();

        if (sortBy === 'serial') {
            items.sort((a, b) => {
                const aNum = typeof a.serialNumber === 'number' ? a.serialNumber : Number.MAX_SAFE_INTEGER;
                const bNum = typeof b.serialNumber === 'number' ? b.serialNumber : Number.MAX_SAFE_INTEGER;
                if (aNum !== bNum) return aNum - bNum;
                return String(a.name || '').localeCompare(String(b.name || ''), 'ml');
            });
        }

        return NextResponse.json({ success: true, data: items });
    } catch (error) {
        console.error('Error fetching Dars:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch Dars list' }, { status: 500 });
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
        const body = await req.json();
        const name = cleanString(body?.name, 140);
        if (!name) {
            return NextResponse.json({ success: false, error: 'Dars name is required' }, { status: 400 });
        }

        let serialNumber: number | undefined;
        if (body?.serialNumber !== undefined && body?.serialNumber !== null && String(body.serialNumber).trim() !== '') {
            const parsedSerial = Number(body.serialNumber);
            if (!Number.isInteger(parsedSerial) || parsedSerial < 1) {
                return NextResponse.json({ success: false, error: 'Serial number must be a positive whole number' }, { status: 400 });
            }
            serialNumber = parsedSerial;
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

        if (serialNumber !== undefined) {
            const existingSerial = await Dars.findOne({ serialNumber }).select('_id').lean();
            if (existingSerial) {
                return NextResponse.json(
                    { success: false, error: `Serial number ${serialNumber} is already assigned to another Dars` },
                    { status: 409 }
                );
            }
        }

        const now = new Date();
        const created = await Dars.create({
            ...(serialNumber !== undefined ? { serialNumber } : {}),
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
            createdAt: now,
            updatedAt: now,
        });

        await recordAuditLog({
            session,
            action: 'dars_created',
            targetType: 'Dars',
            targetId: String(created._id),
            details: created.name,
        });

        invalidateCachePrefixes(['pub:dars', 'mag:']);
        revalidatePath('/dars');
        revalidatePath('/magazine/dars');
        return NextResponse.json({ success: true, data: created }, { status: 201 });
    } catch (error: unknown) {
        console.error('Error creating Dars:', error);
        const msg = error instanceof Error ? error.message : 'Failed to create Dars';
        return NextResponse.json({ success: false, error: msg }, { status: 400 });
    }
}
