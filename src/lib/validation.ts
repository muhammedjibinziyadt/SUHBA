import mongoose from 'mongoose';

export function isValidObjectId(id: string): boolean {
    return mongoose.isValidObjectId(id);
}

export function cleanString(value: unknown, maxLength = 500): string {
    if (typeof value !== 'string') return '';
    return value.trim().slice(0, maxLength);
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

export function sanitizeLeaderDetails(input: unknown) {
    const raw = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>;
    const imageCheck = sanitizeUrl(raw.image, true);
    return {
        name: cleanString(raw.name, 120),
        image: imageCheck.valid ? imageCheck.value : '',
        department: cleanString(raw.department, 120),
        location: cleanString(raw.location, 120),
        phone: cleanString(raw.phone, 30),
    };
}
