import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Dars, User } from '@/lib/models';
import { hashPassword } from '@/lib/password';
import { cleanString, isValidObjectId } from '@/lib/validation';
import { createNotification } from '@/lib/notifications';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const name = cleanString(body?.name, 120);
        const username = cleanString(body?.username, 60).toLowerCase();
        const email = cleanString(body?.email, 160).toLowerCase();
        const password = typeof body?.password === 'string' ? body.password : '';
        const darsId = cleanString(body?.darsId, 60);

        if (!name || !username || password.length < 6) {
            return NextResponse.json(
                { success: false, error: 'Name, username, and a password (min 6 chars) are required' },
                { status: 400 }
            );
        }

        if (!/^[a-z0-9_.-]{3,30}$/.test(username)) {
            return NextResponse.json(
                { success: false, error: 'Username must be 3-30 characters (letters, numbers, ., _, -)' },
                { status: 400 }
            );
        }

        if (!darsId || !isValidObjectId(darsId)) {
            return NextResponse.json(
                { success: false, error: 'Please select a valid Dars' },
                { status: 400 }
            );
        }

        await dbConnect();
        const darsExists = await Dars.findById(darsId).lean();
        if (!darsExists) {
            return NextResponse.json({ success: false, error: 'Selected Dars not found' }, { status: 404 });
        }

        const existing = await User.findOne({ username }).lean();
        if (existing) {
            return NextResponse.json({ success: false, error: 'Username already taken' }, { status: 409 });
        }

        const created = await User.create({
            name,
            username,
            email: email || undefined,
            passwordHash: hashPassword(password),
            role: 'student',
            darsId,
            status: 'pending',
            createdAt: new Date(),
        });

        await createNotification({
            targetRole: 'coordinator',
            title: 'New Student Registration',
            message: `${name} (${username}) requested access for ${darsExists.name}.`,
            link: '/coordinator',
        });

        return NextResponse.json(
            {
                success: true,
                data: {
                    id: String(created._id),
                    name: created.name,
                    username: created.username,
                    status: created.status,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json({ success: false, error: 'Registration failed' }, { status: 500 });
    }
}
