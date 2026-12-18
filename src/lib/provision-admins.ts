import { User } from '@/lib/models';
import { hashPassword, verifyPassword } from '@/lib/password';
import { ALL_PERMISSIONS, DEFAULT_ROLE_PERMISSIONS, type PermissionKey, type UserRole } from '@/lib/jwt';

let provisionedInProcess = false;

interface EnvAccountSpec {
    username: string;
    password: string;
    name: string;
    email?: string;
    role: UserRole;
    permissions: PermissionKey[];
}

async function upsertEnvAccount(spec: EnvAccountSpec): Promise<void> {
    if (!spec.username || !spec.password) return;

    const existing = await User.findOne({ username: spec.username });
    if (!existing) {
        await User.create({
            name: spec.name,
            username: spec.username,
            email: spec.email || undefined,
            passwordHash: hashPassword(spec.password),
            role: spec.role,
            permissions: spec.permissions,
            tokenVersion: 0,
            status: 'active',
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        return;
    }

    let changed = false;
    if (existing.role !== spec.role) {
        existing.role = spec.role;
        changed = true;
    }
    if (!verifyPassword(spec.password, existing.passwordHash) || !String(existing.passwordHash || '').startsWith('$2')) {
        existing.passwordHash = hashPassword(spec.password);
        changed = true;
    }
    if (existing.status !== 'active') {
        existing.status = 'active';
        changed = true;
    }
    if (changed) {
        existing.permissions = spec.permissions;
        existing.updatedAt = new Date();
        await existing.save();
    }
}

/**
 * Idempotently provisions/syncs the Main Admin and Magazine Committee Admin
 * accounts from server-side environment variables without creating duplicates.
 */
export async function ensureProvisionedAdminAccounts(force = false): Promise<void> {
    if (provisionedInProcess && !force) return;

    const mainUsername = (process.env.MAIN_ADMIN_USERNAME || process.env.ADMIN_USERNAME || '').trim().toLowerCase();
    const mainPassword = process.env.MAIN_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || '';
    const mainName = process.env.ADMIN_NAME?.trim() || 'Super Admin';
    const mainEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || '';

    const magUsername = (process.env.MAGAZINE_ADMIN_USERNAME || '').trim().toLowerCase();
    const magPassword = process.env.MAGAZINE_ADMIN_PASSWORD || '';

    await upsertEnvAccount({
        username: mainUsername,
        password: mainPassword,
        name: mainName,
        email: mainEmail,
        role: 'admin',
        permissions: ALL_PERMISSIONS,
    });

    await upsertEnvAccount({
        username: magUsername,
        password: magPassword,
        name: 'Magazine Editorial Committee',
        role: 'magazine_admin',
        permissions: DEFAULT_ROLE_PERMISSIONS.magazine_admin,
    });

    provisionedInProcess = true;
}
