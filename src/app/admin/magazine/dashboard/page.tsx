import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { ALL_PERMISSIONS, DEFAULT_ROLE_PERMISSIONS } from '@/lib/jwt';
import MagazineDashboardShell from '@/components/portal/MagazineDashboardShell';

export const dynamic = 'force-dynamic';

export default async function MagazineDashboardPage() {
    const session = await getSession();

    if (!session) {
        redirect('/admin/magazine');
    }

    const permissions =
        session.role === 'admin'
            ? ALL_PERMISSIONS
            : session.permissions?.length
            ? session.permissions
            : DEFAULT_ROLE_PERMISSIONS[session.role] || [];

    return (
        <MagazineDashboardShell
            name={session.name}
            role={session.role}
            permissions={permissions}
        />
    );
}
