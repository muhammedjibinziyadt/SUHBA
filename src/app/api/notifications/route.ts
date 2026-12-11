import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Notification } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { isValidObjectId } from '@/lib/validation';

export async function GET() {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await dbConnect();
        const filters: Record<string, unknown>[] = [{ targetRole: session.role }];
        if (isValidObjectId(session.sub)) {
            filters.push({ recipientId: session.sub });
        }

        const items = await Notification.find({ $or: filters })
            .sort({ createdAt: -1 })
            .limit(40)
            .lean();

        return NextResponse.json({ success: true, data: items });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to fetch notifications' }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        await dbConnect();

        if (body?.id && isValidObjectId(body.id)) {
            await Notification.findByIdAndUpdate(body.id, { isRead: true });
        } else {
            const filters: Record<string, unknown>[] = [{ targetRole: session.role }];
            if (isValidObjectId(session.sub)) {
                filters.push({ recipientId: session.sub });
            }
            await Notification.updateMany({ $or: filters, isRead: false }, { isRead: true });
        }

        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to update notifications' }, { status: 500 });
    }
}
