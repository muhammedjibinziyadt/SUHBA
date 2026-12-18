import crypto from 'crypto';
import bcrypt from 'bcryptjs';

export function hashPassword(password: string): string {
    return bcrypt.hashSync(password, 12);
}

export function verifyPassword(password: string, storedHash: string): boolean {
    if (!storedHash) return false;

    // Primary: bcrypt ($2a$, $2b$, $2y$)
    if (storedHash.startsWith('$2')) {
        return bcrypt.compareSync(password, storedHash);
    }

    // Legacy compatibility: scrypt salt:hex
    const parts = storedHash.split(':');
    if (parts.length !== 2) return false;
    const [salt, keyHex] = parts;
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
}
