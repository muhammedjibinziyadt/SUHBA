'use client';

import { useEffect, useState } from 'react';
import {
    Phone,
    Briefcase,
    GraduationCap,
    MapPin,
    X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { CoreMemberSeed } from '@/data/seed-data';

const FALLBACK_AVATAR_SVG =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect fill='%23e5e7eb' width='400' height='400'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%239ca3af' font-size='48' font-family='sans-serif'%3EPhoto%3C/text%3E%3C/svg%3E";

function MemberCard({
    member,
    index,
    onSelect,
}: {
    member: CoreMemberSeed;
    index: number;
    onSelect: (member: CoreMemberSeed) => void;
}) {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
            className="group cursor-pointer"
            onClick={() => onSelect(member)}
        >
            <div className="relative aspect-square w-full mb-6 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-900">
                <img
                    src={member.image || FALLBACK_AVATAR_SVG}
                    alt={member.name}
                    className="w-full h-full object-cover transition-all duration-700 group-hover:scale-105 filter grayscale group-hover:grayscale-0"
                    onError={(e) => {
                        e.currentTarget.src = FALLBACK_AVATAR_SVG;
                    }}
                />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
            </div>

            <h3 className="text-lg font-bold text-foreground leading-tight group-hover:text-emerald-600 transition-colors">
                {member.name}
            </h3>
            <p className="text-sm text-muted-foreground font-medium mt-1">
                {member.role}
            </p>
            {member.department ? (
                <p className="text-xs text-muted-foreground/80 mt-0.5 flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                    <span>{member.department}</span>
                </p>
            ) : null}
        </motion.div>
    );
}

function MemberModal({
    member,
    onClose,
}: {
    member: CoreMemberSeed;
    onClose: () => void;
}) {
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [onClose]);

    const phoneHref = member.phone ? `tel:${member.phone.replace(/\s+/g, '')}` : undefined;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-slate-950/70 backdrop-blur-md p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 12 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-800"
            >
                {/* Top Cover Banner */}
                <div className="relative h-28 sm:h-32 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-44 h-44 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />
                    <div className="absolute -bottom-12 left-8 w-40 h-40 bg-emerald-600/15 rounded-full blur-2xl pointer-events-none" />

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm transition-colors cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Circular Overlapping Avatar & Identity */}
                <div className="px-6 sm:px-8 pb-8">
                    <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-14 mb-6">
                        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full ring-4 ring-white dark:ring-slate-900 overflow-hidden bg-slate-100 dark:bg-slate-800 shadow-xl shrink-0">
                            <img
                                src={member.image || FALLBACK_AVATAR_SVG}
                                alt={member.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    e.currentTarget.src = FALLBACK_AVATAR_SVG;
                                }}
                            />
                        </div>

                        <div className="min-w-0 sm:pb-1">
                            <span className="inline-block bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-700/40 text-[11px] font-bold px-3 py-0.5 rounded-full uppercase tracking-wider mb-1.5">
                                {member.role}
                            </span>
                            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-tight">
                                {member.name}
                            </h2>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
                                <GraduationCap className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-500" />
                                <span>
                                    {member.department} • {member.year}
                                </span>
                            </div>
                        </div>
                    </div>

                    {member.bio ? (
                        <p className="rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 px-4 py-3.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                            {member.bio}
                        </p>
                    ) : null}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
                            <h4 className="font-bold text-slate-900 dark:text-white mb-3 text-xs uppercase tracking-wider flex items-center gap-2">
                                <Briefcase className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-500" />
                                <span>ചുമതലകൾ</span>
                            </h4>
                            <ul className="space-y-2">
                                {(member.responsibilities || []).map((item, i) => (
                                    <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 flex flex-col justify-between gap-4">
                            <div>
                                <h4 className="font-bold text-slate-900 dark:text-white mb-3 text-xs uppercase tracking-wider flex items-center gap-2">
                                    <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-500" />
                                    <span>ബന്ധപ്പെടാൻ</span>
                                </h4>
                                <div className="space-y-2.5">
                                    <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                                        <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-500 shrink-0" />
                                        <span>{member.location}</span>
                                    </div>
                                    <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                                        <Phone className="w-4 h-4 text-emerald-600 dark:text-emerald-500 shrink-0" />
                                        <span>{member.phone}</span>
                                    </div>
                                </div>
                            </div>

                            {phoneHref ? (
                                <a
                                    href={phoneHref}
                                    className="inline-flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                                >
                                    <Phone className="w-3.5 h-3.5" />
                                    <span>ഫോൺ വിളിക്കുക</span>
                                </a>
                            ) : null}
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

export default function CoreCommitteeClient({ initialMembers }: { initialMembers: CoreMemberSeed[] }) {
    const [selectedMember, setSelectedMember] = useState<CoreMemberSeed | null>(null);

    return (
        <section className="min-h-screen bg-background py-20 sm:py-32">
            <div className="container mx-auto px-4 sm:px-6">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold tracking-widest text-sm mb-4 block">
                        നേതൃനിര
                    </span>
                    <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white tracking-wide leading-[1.3]">
                        സുഹ്ബ കമ്മിറ്റി <span className="text-slate-400 dark:text-slate-600">2026-27</span>
                    </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12 max-w-7xl mx-auto">
                    <AnimatePresence mode="popLayout">
                        {initialMembers.map((member, index) => (
                            <MemberCard
                                key={member._id || `${member.name}-${index}`}
                                member={member}
                                index={index}
                                onSelect={setSelectedMember}
                            />
                        ))}
                    </AnimatePresence>
                </div>
            </div>

            <AnimatePresence>
                {selectedMember && (
                    <MemberModal member={selectedMember} onClose={() => setSelectedMember(null)} />
                )}
            </AnimatePresence>
        </section>
    );
}
