import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ADMIN_COOKIE_NAME, verifyAdminToken } from '@/lib/jwt';

export async function middleware(req: NextRequest) {
    if (req.nextUrl.pathname.startsWith('/admin/dashboard')) {
        const token = req.cookies.get(ADMIN_COOKIE_NAME);

        if (!token?.value) {
            return NextResponse.redirect(new URL('/admin/login', req.url));
        }

        const isValid = await verifyAdminToken(token.value);
        if (!isValid) {
            return NextResponse.redirect(new URL('/admin/login', req.url));
        }

        const response = NextResponse.next();
        response.headers.set('Cache-Control', 'no-store');
        return response;
    }

    return NextResponse.next();
}

export const config = {
    matcher: '/admin/dashboard/:path*',
};
