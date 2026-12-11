export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://suhba.org';

export const SITE_HOST = (() => {
    try {
        return new URL(SITE_URL).hostname;
    } catch {
        return 'suhba.org';
    }
})();
