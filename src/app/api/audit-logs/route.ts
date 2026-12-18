import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { AuditLog } from '@/lib/models';
import { requireCommitteePermission } from '@/lib/auth';
import { cleanString } from '@/lib/validation';

export async function GET(req: Request) {
    const session = await requireCommitteePermission('audit');
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const action = cleanString(searchParams.get('action'), 60);
        const query = action && action !== 'all' ? { action } : {};

        await dbConnect();
        const logs = await AuditLog.find(query).sort({ createdAt: -1 }).limit(200).lean();
        return NextResponse.json({ success: true, data: logs });
    } catch {
        return NextResponse.json({ success: false, error: 'Failed to fetch audit logs' }, { status: 500 });
    }
}
