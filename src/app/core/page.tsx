import CoreCommitteeClient from '@/components/sections/CoreCommitteeClient';
import { INITIAL_CORE_MEMBERS, type CoreMemberSeed } from '@/data/seed-data';
import dbConnect from '@/lib/db';
import { CoreMember } from '@/lib/models';
import { cachedQuery } from '@/lib/server-cache';

export const dynamic = 'force-dynamic';

async function getCoreMembers(): Promise<CoreMemberSeed[]> {
    return cachedQuery(
        'pub:core:members',
        60,
        async () => {
            try {
                await dbConnect();
                let members = await CoreMember.find({}).sort({ priority: -1, createdAt: 1 }).lean();
                if (members.length === 0) {
                    await CoreMember.insertMany(INITIAL_CORE_MEMBERS);
                    members = await CoreMember.find({}).sort({ priority: -1, createdAt: 1 }).lean();
                }
                return members.map((m) => ({
                    _id: String(m._id),
                    name: m.name,
                    role: m.role,
                    category: m.category,
                    department: m.department || '',
                    year: m.year || '',
                    image: m.image || '',
                    bio: m.bio || '',
                    location: m.location || '',
                    phone: m.phone || '',
                    responsibilities: Array.isArray(m.responsibilities) ? m.responsibilities : [],
                    color: m.color || 'from-blue-500 to-indigo-600',
                    priority: typeof m.priority === 'number' ? m.priority : 0,
                }));
            } catch (error) {
                console.error('SSR core members load failed, using seed fallback:', error);
                return INITIAL_CORE_MEMBERS;
            }
        },
        (res) => res.length > 0
    );
}

export default async function CorePage() {
    const members = await getCoreMembers();
    return <CoreCommitteeClient initialMembers={members} />;
}
