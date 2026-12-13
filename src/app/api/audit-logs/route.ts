import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { AuditLog } from '@/lib/models';
import { requireRole } from '@/lib/auth';

export async function GET() {
    const session = await requireRole(['admin', 'chief_editor']);
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await dbConnect();
        const logs = await AuditLog.find({}).sort({ createdAt: -1 }).limit(100).lean();
        return NextResponse.json({ success: true, data: logs });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to fetch audit logs' }, { status: 500 });
    }
}
