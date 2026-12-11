import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import { SubWingLeader } from '@/lib/models';
import { INITIAL_SUBWING_LEADERS } from '@/data/seed-data';
import { cleanString, sanitizeLeaderDetails } from '@/lib/validation';

export async function GET() {
    try {
        await dbConnect();
        const count = await SubWingLeader.countDocuments();
        if (count === 0) {
            await SubWingLeader.insertMany(INITIAL_SUBWING_LEADERS);
        }

        const leaders = await SubWingLeader.find({}).lean();
        return NextResponse.json({ success: true, data: leaders });
    } catch (error) {
        console.error('Error fetching subwing leaders:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch subwing leaders' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const isAuthenticated = await verifyAuth();
    if (!isAuthenticated) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await dbConnect();
        const body = await req.json();
        const subWingTitle = cleanString(body?.subWingTitle, 100);

        if (!subWingTitle) {
            return NextResponse.json({ success: false, error: 'subWingTitle is required' }, { status: 400 });
        }

        const chairman = sanitizeLeaderDetails(body?.chairman);
        const convener = sanitizeLeaderDetails(body?.convener);

        const updatedLeader = await SubWingLeader.findOneAndUpdate(
            { subWingTitle },
            { chairman, convener, updatedAt: new Date() },
            { upsert: true, new: true }
        );

        return NextResponse.json({ success: true, data: updatedLeader });
    } catch (error) {
        console.error('Error updating subwing leader:', error);
        return NextResponse.json({ success: false, error: 'Failed to update subwing leader' }, { status: 400 });
    }
}
