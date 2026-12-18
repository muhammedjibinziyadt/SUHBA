import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
    ADMIN_COOKIE_NAME,
    COMMITTEE_ROLES,
    verifySessionToken,
} from '@/lib/jwt';

export async function middleware(req: NextRequest) {
    const pathname = req.nextUrl.pathname;

    if (pathname === '/admin/login' || pathname === '/admin/magazine') {
        return NextResponse.next();
    }

    if (pathname === '/admin' || pathname.startsWith('/admin/')) {
        const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
        const session = token ? await verifySessionToken(token) : null;

        if (!session || !COMMITTEE_ROLES.includes(session.role)) {
            const loginPath = pathname.startsWith('/admin/magazine/')
                ? '/admin/magazine'
                : '/admin/login';
            return NextResponse.redirect(new URL(loginPath, req.url));
        }

        const response = NextResponse.next();
        response.headers.set('Cache-Control', 'no-store');
        return response;
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/admin', '/admin/:path*'],
};
