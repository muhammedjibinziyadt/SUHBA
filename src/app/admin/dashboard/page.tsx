import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { getSession } from '@/lib/auth';
import MainAdminPanel from '@/components/portal/MainAdminPanel';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
    const session = await getSession();

    if (!session) {
        redirect('/admin/login');
    }

    if (session.role !== 'admin') {
        return (
            <div className="font-outfit min-h-screen bg-slate-950 text-slate-200 flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-slate-900 border border-red-500/30 rounded-2xl p-8 text-center space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-400 flex items-center justify-center mx-auto">
                        <ShieldAlert className="w-6 h-6" />
                    </div>
                    <h1 className="text-xl font-bold text-white">Access Denied (403)</h1>
                    <p className="text-sm text-slate-400">
                        Main Admin Dashboard is strictly restricted to Super Admin. Magazine Committee accounts only have access to the Magazine CMS.
                    </p>
                    <div className="pt-2">
                        <Link
                            href="/admin/magazine/dashboard"
                            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
                        >
                            Open Magazine CMS
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return <MainAdminPanel adminName={session.name} adminRole={session.role} />;
}
