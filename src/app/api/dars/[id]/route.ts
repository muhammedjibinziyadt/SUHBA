import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Dars } from '@/lib/models';
import { requireRole } from '@/lib/auth';
import { cleanString, isValidObjectId, sanitizeUrl } from '@/lib/validation';
import { invalidateCachePrefixes } from '@/lib/server-cache';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await requireRole(['admin', 'coordinator']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid Dars ID' }, { status: 400 });
        }

        if (session.role === 'coordinator' && session.darsId !== id) {
            return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }

        await dbConnect();
        const body = await req.json();
        const update: Record<string, unknown> = {};

        if (body?.name !== undefined && session.role === 'admin') {
            const name = cleanString(body.name, 140);
            if (!name) return NextResponse.json({ success: false, error: 'Name is required' }, { status: 400 });
            update.name = name;
        }
        if (body?.serialNumber !== undefined && session.role === 'admin') {
            const rawSerial = String(body.serialNumber ?? '').trim();
            if (rawSerial === '') {
                update.$unset = { serialNumber: 1 };
            } else {
                const parsedSerial = Number(rawSerial);
                if (!Number.isInteger(parsedSerial) || parsedSerial < 1) {
                    return NextResponse.json(
                        { success: false, error: 'Serial number must be a positive whole number' },
                        { status: 400 }
                    );
                }
                const existingSerial = await Dars.findOne({ serialNumber: parsedSerial, _id: { $ne: id } })
                    .select('_id')
                    .lean();
                if (existingSerial) {
                    return NextResponse.json(
                        { success: false, error: `Serial number ${parsedSerial} is already assigned to another Dars` },
                        { status: 409 }
                    );
                }
                update.serialNumber = parsedSerial;
            }
        }
        if (body?.place !== undefined) update.place = cleanString(body.place, 120);
        if (body?.district !== undefined) update.district = cleanString(body.district, 120);
        if (body?.usthadName !== undefined) update.usthadName = cleanString(body.usthadName, 120);
        if (body?.phoneNumber !== undefined) update.phoneNumber = cleanString(body.phoneNumber, 40);
        if (body?.image !== undefined) {
            const imageCheck = sanitizeUrl(body.image, true);
            if (!imageCheck.valid) {
                return NextResponse.json({ success: false, error: 'Invalid image URL' }, { status: 400 });
            }
            update.image = imageCheck.value;
        }
        if (body?.description !== undefined) update.description = cleanString(body.description, 1000);
        if (body?.coordinatorId !== undefined && session.role === 'admin') {
            const coordId = cleanString(body.coordinatorId, 60);
            if (coordId && !isValidObjectId(coordId)) {
                return NextResponse.json({ success: false, error: 'Invalid coordinatorId' }, { status: 400 });
            }
            update.coordinatorId = coordId || null;
        }
        if (typeof body?.isActive === 'boolean' && session.role === 'admin') {
            update.isActive = body.isActive;
        }

        update.updatedAt = new Date();

        const updated = await Dars.findByIdAndUpdate(id, update, { new: true });
        if (!updated) {
            return NextResponse.json({ success: false, error: 'Dars not found' }, { status: 404 });
        }

        invalidateCachePrefixes(['pub:dars', 'mag:']);
        return NextResponse.json({ success: true, data: updated });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to update Dars' }, { status: 500 });
    }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await requireRole(['admin']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) {
            return NextResponse.json({ success: false, error: 'Invalid Dars ID' }, { status: 400 });
        }

        await dbConnect();
        const deleted = await Dars.findByIdAndDelete(id);
        if (!deleted) {
            return NextResponse.json({ success: false, error: 'Dars not found' }, { status: 404 });
        }

        invalidateCachePrefixes(['pub:dars', 'mag:']);
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to delete Dars' }, { status: 500 });
    }
}
