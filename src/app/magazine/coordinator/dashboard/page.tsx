'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Building2, FileCheck, FilePlus, Users } from 'lucide-react';
import CoordinatorRouteShell from '@/components/portal/CoordinatorRouteShell';

export default function CoordinatorDashboardPage() {
    const [stats, setStats] = useState({ students: 0, submissions: 0, approved: 0, published: 0 });
    const [darsName, setDarsName] = useState('Assigned Dars');

    useEffect(() => {
        Promise.all([
            fetch('/api/users'),
            fetch('/api/articles?scope=dars'),
            fetch('/api/auth/me'),
            fetch('/api/dars?all=true'),
        ])
            .then(async ([uRes, aRes, meRes, dRes]) => {
                const uJson = await uRes.json();
                const aJson = await aRes.json();
                const meJson = await meRes.json();
                const dJson = await dRes.json();

                const listA = Array.isArray(aJson.data) ? aJson.data : [];
                setStats({
                    students: Array.isArray(uJson.data) ? uJson.data.length : 0,
                    submissions: listA.length,
                    approved: listA.filter((a: { status: string }) => a.status === 'approved' || a.status === 'coordinator_approved').length,
                    published: listA.filter((a: { status: string }) => a.status === 'published').length,
                });

                const myDarsId = meJson.data?.darsId;
                if (myDarsId && Array.isArray(dJson.data)) {
                    const found = dJson.data.find((d: { _id: string }) => d._id === myDarsId);
                    if (found?.name) setDarsName(found.name);
                }
            })
            .catch(() => {});
    }, []);

    return (
        <CoordinatorRouteShell title={`Coordinator Dashboard — ${darsName}`}>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <Users className="w-5 h-5 text-emerald-500 mb-2" />
                    <p className="text-2xl font-bold text-white">{stats.students}</p>
                    <p className="text-xs text-slate-400">Dars Students</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <FileCheck className="w-5 h-5 text-emerald-500 mb-2" />
                    <p className="text-2xl font-bold text-white">{stats.submissions}</p>
                    <p className="text-xs text-slate-400">Total Submissions</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <Building2 className="w-5 h-5 text-emerald-500 mb-2" />
                    <p className="text-2xl font-bold text-white">{stats.approved}</p>
                    <p className="text-xs text-slate-400">Approved</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <FilePlus className="w-5 h-5 text-emerald-500 mb-2" />
                    <p className="text-2xl font-bold text-white">{stats.published}</p>
                    <p className="text-xs text-slate-400">Published</p>
                </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
                <Link
                    href="/magazine/coordinator/submissions/new"
                    className="p-6 rounded-2xl bg-emerald-600/10 border border-emerald-500/30 hover:border-emerald-400 transition-all"
                >
                    <h2 className="font-bold text-white mb-1">Submit Article on Behalf of Student</h2>
                    <p className="text-xs text-slate-400">
                        Use Rich Text Editor or upload DOCX/PDF for your Dars.
                    </p>
                </Link>
                <Link
                    href="/magazine/coordinator/submissions"
                    className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition-all"
                >
                    <h2 className="font-bold text-white mb-1">Review & Track Dars Submissions</h2>
                    <p className="text-xs text-slate-400">
                        Approve student drafts, inspect editorial notes, and resubmit revisions.
                    </p>
                </Link>
            </div>
        </CoordinatorRouteShell>
    );
}
