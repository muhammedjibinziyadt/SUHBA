import dbConnect from '@/lib/db';
import { Category } from '@/lib/models';

export const DEFAULT_MAGAZINE_CATEGORIES = [
    { name: 'Religious Knowledge', nameMl: 'മതവിജ്ഞാനം', slug: 'religious-knowledge', order: 1 },
    { name: 'History', nameMl: 'ചരിത്രം', slug: 'history', order: 2 },
    { name: 'Literature', nameMl: 'സാഹിത്യം', slug: 'literature', order: 3 },
    { name: 'Poetry', nameMl: 'കവിത', slug: 'poetry', order: 4 },
    { name: 'Arabic Language', nameMl: 'അറബി ഭാഷ', slug: 'arabic-language', order: 5 },
    { name: 'Social', nameMl: 'സാമൂഹികം', slug: 'social', order: 6 },
    { name: 'Knowledge', nameMl: 'വിജ്ഞാനം', slug: 'knowledge', order: 7 },
    { name: 'Students Corner', nameMl: 'വിദ്യാർത്ഥി കോർണർ', slug: 'students-corner', order: 8 },
];

export async function ensureDefaultCategories() {
    await dbConnect();
    const count = await Category.countDocuments({});
    if (count > 0) return;

    await Category.insertMany(
        DEFAULT_MAGAZINE_CATEGORIES.map((c) => ({
            ...c,
            isActive: true,
            createdAt: new Date(),
        })),
        { ordered: false }
    ).catch(() => {});
}
