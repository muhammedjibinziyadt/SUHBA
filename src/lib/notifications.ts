import dbConnect from '@/lib/db';
import { Notification } from '@/lib/models';
import type { UserRole } from '@/lib/jwt';

export async function createNotification(params: {
    recipientId?: string;
    targetRole?: UserRole;
    title: string;
    message: string;
    link?: string;
}) {
    try {
        await dbConnect();
        await Notification.create({
            recipientId: params.recipientId || undefined,
            targetRole: params.targetRole || undefined,
            title: params.title,
            message: params.message,
            link: params.link || '',
            isRead: false,
            createdAt: new Date(),
        });
    } catch (error) {
        console.error('Failed to create notification:', error);
    }
}
