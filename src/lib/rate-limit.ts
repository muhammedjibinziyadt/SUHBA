import dbConnect from '@/lib/db';
import { RateLimit } from '@/lib/models';

export async function checkRateLimit(
    key: string,
    maxRequests = 30,
    windowMs = 60_000
): Promise<{ allowed: boolean; remaining: number }> {
    try {
        await dbConnect();
        const now = new Date();
        const existing = await RateLimit.findOne({ key });

        if (!existing || existing.resetAt <= now) {
            await RateLimit.findOneAndUpdate(
                { key },
                { count: 1, resetAt: new Date(now.getTime() + windowMs) },
                { upsert: true, new: true }
            );
            return { allowed: true, remaining: maxRequests - 1 };
        }

        if (existing.count >= maxRequests) {
            return { allowed: false, remaining: 0 };
        }

        const updated = await RateLimit.findOneAndUpdate(
            { key },
            { $inc: { count: 1 } },
            { new: true }
        );
        const count = updated ? Number(updated.count) : existing.count + 1;
        return { allowed: true, remaining: Math.max(0, maxRequests - count) };
    } catch {
        return { allowed: true, remaining: maxRequests };
    }
}
