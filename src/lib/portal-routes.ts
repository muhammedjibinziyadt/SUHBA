const PORTAL_PREFIXES = [
    '/admin',
    '/editorial',
    '/coordinator',
    '/student',
    '/portal',
    '/magazine/coordinator',
    '/magazine/editor',
];

/**
 * Returns true when the current pathname belongs to a dark portal/dashboard route
 * where the public site header, announcement bar, and footer should be hidden.
 */
export function isPortalPath(pathname: string | null | undefined): boolean {
    if (!pathname) return false;
    return PORTAL_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
