const PORTAL_PREFIXES = ['/admin'];

/**
 * Returns true when the current pathname belongs to the protected committee Admin Dashboard
 * where the public site header, announcement bar, and footer should be hidden.
 */
export function isPortalPath(pathname: string | null | undefined): boolean {
    if (!pathname) return false;
    return PORTAL_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
