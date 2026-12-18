export interface SocialLinkItem {
    platform: string;
    label: string;
    url: string;
    enabled: boolean;
}

export interface SiteSocialContact {
    contactEmail: string;
    contactPhones: string[];
    organizationAddress: string[];
    socialLinks: SocialLinkItem[];
}

export const DEFAULT_CONTACT_EMAIL = 'Suhba313@gmail.com';
export const DEFAULT_CONTACT_PHONES = ['+91 98470 70200', '+91 97473 99584'];
export const DEFAULT_ORG_ADDRESS = ['ഫൈസാബാദ്, പട്ടിക്കാട് പി.ഒ.', 'മലപ്പുറം, കേരളം 679325'];

export const DEFAULT_SOCIAL_LINKS: SocialLinkItem[] = [
    {
        platform: 'instagram',
        label: 'Instagram',
        url: 'https://www.instagram.com/suhba_alathurpadidars?dmpr=MWkzOGxueG15ODVzbg==',
        enabled: true,
    },
    {
        platform: 'youtube',
        label: 'YouTube',
        url: 'https://youtube.com/@suhbstudentsunion?si=4UKjaTxwM2Rwd8vl',
        enabled: true,
    },
    {
        platform: 'facebook',
        label: 'Facebook',
        url: '',
        enabled: true,
    },
];

export const DEFAULT_SITE_SOCIAL_CONTACT: SiteSocialContact = {
    contactEmail: DEFAULT_CONTACT_EMAIL,
    contactPhones: DEFAULT_CONTACT_PHONES,
    organizationAddress: DEFAULT_ORG_ADDRESS,
    socialLinks: DEFAULT_SOCIAL_LINKS,
};

export function normalizeSiteSocialContact(raw?: {
    contactEmail?: unknown;
    contactPhones?: unknown;
    organizationAddress?: unknown;
    socialLinks?: unknown;
} | null): SiteSocialContact {
    const email =
        typeof raw?.contactEmail === 'string' && raw.contactEmail.trim()
            ? raw.contactEmail.trim()
            : DEFAULT_CONTACT_EMAIL;

    const contactPhones =
        Array.isArray(raw?.contactPhones) && raw.contactPhones.length > 0
            ? raw.contactPhones.map((p) => (typeof p === 'string' ? p.trim() : '')).filter(Boolean)
            : DEFAULT_CONTACT_PHONES;

    const organizationAddress =
        Array.isArray(raw?.organizationAddress) && raw.organizationAddress.length > 0
            ? raw.organizationAddress.map((a) => (typeof a === 'string' ? a.trim() : '')).filter(Boolean)
            : DEFAULT_ORG_ADDRESS;

    if (!Array.isArray(raw?.socialLinks) || raw.socialLinks.length === 0) {
        return {
            contactEmail: email,
            contactPhones,
            organizationAddress,
            socialLinks: DEFAULT_SOCIAL_LINKS.map((item) => ({ ...item })),
        };
    }

    const sanitized: SocialLinkItem[] = raw.socialLinks
        .map((item) => {
            const obj = item as Record<string, unknown>;
            const platform = typeof obj?.platform === 'string' ? obj.platform.trim().toLowerCase() : '';
            const label = typeof obj?.label === 'string' ? obj.label.trim() : '';
            const url = typeof obj?.url === 'string' ? obj.url.trim() : '';
            const enabled = obj?.enabled !== false;
            if (!platform && !label) return null;
            return {
                platform: platform || label.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                label: label || platform,
                url,
                enabled,
            };
        })
        .filter((item): item is SocialLinkItem => item !== null);

    return {
        contactEmail: email,
        contactPhones,
        organizationAddress,
        socialLinks: sanitized.length > 0 ? sanitized : DEFAULT_SOCIAL_LINKS.map((item) => ({ ...item })),
    };
}
