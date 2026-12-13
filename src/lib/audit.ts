import dbConnect from '@/lib/db';
import { AuditLog } from '@/lib/models';
import type { SessionPayload } from '@/lib/jwt';

export async function recordAuditLog(params: {
    session?: SessionPayload | null;
    action: string;
    targetType?: string;
    targetId?: string;
    details?: string;
}) {
    try {
        await dbConnect();
        await AuditLog.create({
            actorId: params.session?.sub || '',
            actorName: params.session?.name || 'System',
            actorRole: params.session?.role || 'system',
            action: params.action,
            targetType: params.targetType || '',
            targetId: params.targetId || '',
            details: params.details || '',
            createdAt: new Date(),
        });
    } catch (error) {
        console.error('Audit log error:', error);
    }
}
