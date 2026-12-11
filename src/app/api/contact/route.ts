import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import { ContactMessage } from '@/lib/models';
import { cleanString } from '@/lib/validation';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
    const isAuthenticated = await verifyAuth();
    if (!isAuthenticated) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await dbConnect();
        const messages = await ContactMessage.find({}).sort({ createdAt: -1 }).lean();
        return NextResponse.json({ success: true, data: messages });
    } catch (error) {
        console.error('Error fetching contact messages:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch messages' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();

        const name = cleanString(body?.name, 120);
        const email = cleanString(body?.email, 160);
        const subject = cleanString(body?.subject, 200);
        const message = cleanString(body?.message, 2000);

        if (!name || !email || !subject || !message) {
            return NextResponse.json(
                { success: false, error: 'All fields are required' },
                { status: 400 }
            );
        }

        if (!EMAIL_REGEX.test(email)) {
            return NextResponse.json(
                { success: false, error: 'Please provide a valid email address' },
                { status: 400 }
            );
        }

        await dbConnect();
        const saved = await ContactMessage.create({
            name,
            email,
            subject,
            message,
            createdAt: new Date(),
        });

        return NextResponse.json({ success: true, data: saved }, { status: 201 });
    } catch (error) {
        console.error('Contact form submission error:', error);
        return NextResponse.json({ success: false, error: 'Failed to submit message' }, { status: 500 });
    }
}
