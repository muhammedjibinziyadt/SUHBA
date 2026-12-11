import { cookies } from 'next/headers';
import { ADMIN_COOKIE_NAME, verifyAdminToken } from '@/lib/jwt';

export async function verifyAuth(): Promise<boolean> {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME);

    if (!token?.value) {
        return false;
    }

    return verifyAdminToken(token.value);
}
