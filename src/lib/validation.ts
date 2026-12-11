import mongoose from 'mongoose';

export function isValidObjectId(id: string): boolean {
    return mongoose.isValidObjectId(id);
}

export function cleanString(value: unknown, maxLength = 500): string {
    if (typeof value !== 'string') return '';
    return value.trim().slice(0, maxLength);
}

export function slugify(input: string, fallbackPrefix = 'item'): string {
    const ascii = input
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60);

    return ascii ? `${ascii}-${Date.now().toString(36).slice(-4)}` : `${fallbackPrefix}-${Date.now().toString(36)}`;
}

export function estimateReadTimeMinutes(content: string): number {
    const words = content.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 180));
}

/**
 * Validates URLs to permit only http(s) or relative root paths, blocking javascript:/data: payloads.
 */
export function sanitizeUrl(value: unknown, allowEmpty = true): { valid: boolean; value: string } {
    if (value === undefined || value === null || value === '') {
        return { valid: allowEmpty, value: '' };
    }
    if (typeof value !== 'string') {
        return { valid: false, value: '' };
    }
    const trimmed = value.trim();
    if (!trimmed) {
        return { valid: allowEmpty, value: '' };
    }
    if (trimmed.startsWith('/')) {
        return { valid: true, value: trimmed };
    }
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            return { valid: true, value: trimmed };
        }
        return { valid: false, value: '' };
    } catch {
        return { valid: false, value: '' };
    }
}
