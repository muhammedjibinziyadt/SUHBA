import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import { Prebook } from '@/lib/models';
import { cleanString } from '@/lib/validation';

const PRICE_PER_COPY = 300;
const DELIVERY_CHARGE = 60;

export async function GET() {
    const isAuthenticated = await verifyAuth();
    if (!isAuthenticated) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await dbConnect();
        const bookings = await Prebook.find({}).sort({ createdAt: -1 }).lean();
        return NextResponse.json({ success: true, data: bookings });
    } catch (error) {
        console.error('Error fetching bookings:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch bookings' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();

        const name = cleanString(body?.name, 120);
        const place = cleanString(body?.place, 120);
        const phone = cleanString(body?.phone, 30);
        const phone2 = cleanString(body?.phone2, 30);
        const address = cleanString(body?.address, 500);
        const post = cleanString(body?.post, 120);
        const pinCode = cleanString(body?.pinCode, 20);
        const copies = typeof body?.copies === 'number' && Number.isInteger(body.copies) ? body.copies : Number(body?.copies);
        const paymentMethod = body?.paymentMethod;
        const deliveryMethod = body?.deliveryMethod;

        if (!name || !place || !phone) {
            return NextResponse.json(
                { success: false, error: 'Name, place, and primary phone number are required' },
                { status: 400 }
            );
        }

        if (!Number.isInteger(copies) || copies < 1 || copies > 500) {
            return NextResponse.json(
                { success: false, error: 'Copies must be an integer between 1 and 500' },
                { status: 400 }
            );
        }

        if (paymentMethod !== 'online' && paymentMethod !== 'offline') {
            return NextResponse.json(
                { success: false, error: 'Valid payment method is required' },
                { status: 400 }
            );
        }

        if (paymentMethod === 'online' && deliveryMethod !== 'postal' && deliveryMethod !== 'pickup') {
            return NextResponse.json(
                { success: false, error: 'Delivery method is required for online payment' },
                { status: 400 }
            );
        }

        if (paymentMethod === 'online' && deliveryMethod === 'postal' && (!address || !post || !pinCode)) {
            return NextResponse.json(
                { success: false, error: 'Full postal address, post office, and PIN code are required for postal delivery' },
                { status: 400 }
            );
        }

        const totalAmount =
            copies * PRICE_PER_COPY +
            (paymentMethod === 'online' && deliveryMethod === 'postal' ? DELIVERY_CHARGE : 0);

        const bookingId = `ALM-${crypto.randomInt(100000, 1000000)}`;

        await dbConnect();
        const created = await Prebook.create({
            bookingId,
            name,
            place,
            phone,
            phone2,
            address,
            post,
            pinCode,
            copies,
            paymentMethod,
            deliveryMethod: paymentMethod === 'online' ? deliveryMethod : undefined,
            totalAmount,
            createdAt: new Date(),
        });

        const googleScriptUrl = process.env.GOOGLE_SCRIPT_URL;
        if (googleScriptUrl) {
            fetch(googleScriptUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    bookingId,
                    name,
                    place,
                    phone,
                    phone2,
                    address,
                    post,
                    pinCode,
                    copies,
                    paymentMethod,
                    deliveryMethod,
                    totalAmount,
                }),
            }).catch((err) => {
                console.error('Optional Google Script sync error:', err);
            });
        }

        return NextResponse.json({ success: true, data: created }, { status: 201 });
    } catch (error) {
        console.error('Prebook submission error:', error);
        return NextResponse.json({ success: false, error: 'Failed to submit booking' }, { status: 500 });
    }
}
