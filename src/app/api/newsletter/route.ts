import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { NewsletterSubscriber } from '@/lib/models';
import { requireRole } from '@/lib/auth';
import { cleanString } from '@/lib/validation';
import { checkRateLimit } from '@/lib/rate-limit';

export async function GET() {
    const session = await requireRole(['admin', 'chief_editor', 'editor']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await dbConnect();
        const subscribers = await NewsletterSubscriber.find({}).sort({ createdAt: -1 }).lean();
        return NextResponse.json({ success: true, data: subscribers });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to load subscribers' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anon';
        const limit = await checkRateLimit(`newsletter:${ip}`, 10, 60_000);
        if (!limit.allowed) {
            return NextResponse.json({ success: false, error: 'Too many requests' }, { status: 429 });
        }

        const body = await req.json();
        const email = cleanString(body?.email, 140).toLowerCase();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return NextResponse.json({ success: false, error: 'Valid email is required' }, { status: 400 });
        }

        await dbConnect();
        await NewsletterSubscriber.findOneAndUpdate(
            { email },
            { email, createdAt: new Date() },
            { upsert: true, new: true }
        );

        return NextResponse.json({ success: true, message: 'Subscribed successfully' }, { status: 201 });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to subscribe' }, { status: 500 });
    }
}
