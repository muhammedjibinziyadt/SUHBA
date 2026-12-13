import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
    ADMIN_COOKIE_NAME,
    PORTAL_COOKIE_NAME,
    type UserRole,
    verifySessionToken,
} from '@/lib/jwt';

const ROUTE_ROLE_GUARDS: { prefix: string; roles: UserRole[]; loginPath: string }[] = [
    { prefix: '/admin/dashboard', roles: ['admin'], loginPath: '/admin/login' },
    { prefix: '/editorial', roles: ['admin', 'chief_editor', 'editor'], loginPath: '/portal/login' },
    { prefix: '/magazine/editor', roles: ['admin', 'chief_editor', 'editor'], loginPath: '/portal/login' },
    { prefix: '/coordinator', roles: ['admin', 'coordinator'], loginPath: '/portal/login' },
    { prefix: '/magazine/coordinator', roles: ['admin', 'coordinator'], loginPath: '/portal/login' },
    { prefix: '/student', roles: ['admin', 'student'], loginPath: '/portal/login' },
];

export async function middleware(req: NextRequest) {
    const pathname = req.nextUrl.pathname;
    const guard = ROUTE_ROLE_GUARDS.find((item) => pathname.startsWith(item.prefix));

    if (!guard) {
        return NextResponse.next();
    }

    const portalToken = req.cookies.get(PORTAL_COOKIE_NAME)?.value;
    const adminToken = req.cookies.get(ADMIN_COOKIE_NAME)?.value;

    const session =
        (portalToken ? await verifySessionToken(portalToken) : null) ||
        (adminToken ? await verifySessionToken(adminToken) : null);

    if (!session || !guard.roles.includes(session.role)) {
        return NextResponse.redirect(new URL(guard.loginPath, req.url));
    }

    const response = NextResponse.next();
    response.headers.set('Cache-Control', 'no-store');
    return response;
}

export const config = {
    matcher: [
        '/admin/dashboard/:path*',
        '/editorial/:path*',
        '/coordinator/:path*',
        '/student/:path*',
        '/magazine/editor/:path*',
        '/magazine/coordinator/:path*',
    ],
};
