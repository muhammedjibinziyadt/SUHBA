'use client';

import { useState } from 'react';
import {
    Phone,
    Award,
    Users,
    Target,
    Briefcase,
    GraduationCap,
    ChevronRight,
    MapPin,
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
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden cursor-pointer hover:shadow-xl hover:border-emerald-500/50 transition-all duration-300"
            onClick={() => onSelect(member)}
        >
            <div className="relative h-72 overflow-hidden">
                <img
                    src={member.image || FALLBACK_AVATAR_SVG}
                    alt={member.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    onError={(e) => {
                        e.currentTarget.src = FALLBACK_AVATAR_SVG;
                    }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

                <div className="absolute top-4 left-4">
                    <span className="bg-white/90 dark:bg-slate-900/90 backdrop-blur text-slate-900 dark:text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
                        {member.role}
                    </span>
                </div>
            </div>

            <div className="p-5">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1 group-hover:text-emerald-600 transition-colors">
                    {member.name}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 flex items-center gap-2">
                    <GraduationCap className="w-4 h-4" />
                    {member.department}
                </p>

                <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-medium text-slate-400">പ്രൊഫൈൽ കാണുക</span>
                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                        <ChevronRight className="w-4 h-4" />
                    </div>
                </div>
            </div>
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
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-slate-900/60 backdrop-blur-sm p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col md:flex-row border border-slate-200 dark:border-slate-800"
            >
                <div className="w-full md:w-2/5 h-64 md:h-auto relative">
                    <img
                        src={member.image || FALLBACK_AVATAR_SVG}
                        alt={member.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                            e.currentTarget.src = FALLBACK_AVATAR_SVG;
                        }}
                    />
                    <div className="absolute top-4 left-4 md:hidden">
                        <span className="bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
                            {member.role}
                        </span>
                    </div>
                </div>

                <div className="flex-1 p-8 md:p-10 relative">
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                    >
                        <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>

                    <div className="mb-6">
                        <span className="hidden md:inline-block bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-3">
                            {member.role}
                        </span>
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{member.name}</h2>
                        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm">
                            <GraduationCap className="w-4 h-4" />
                            <span>
                                {member.department} • {member.year}
                            </span>
                        </div>
                    </div>

                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-8">{member.bio}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                        <div>
                            <h4 className="font-bold text-slate-900 dark:text-white mb-3 text-sm uppercase tracking-wider">
                                ചുമതലകൾ
                            </h4>
                            <ul className="space-y-2">
                                {(member.responsibilities || []).map((item, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-900 dark:text-white mb-3 text-sm uppercase tracking-wider">
                                ബന്ധപ്പെടാൻ
                            </h4>
                            <div className="space-y-3">
                                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                                    <MapPin className="w-4 h-4 text-emerald-500" />
                                    {member.location}
                                </div>
                                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                                    <Phone className="w-4 h-4 text-emerald-500" />
                                    {member.phone}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

export default function CoreCommitteeClient({ initialMembers }: { initialMembers: CoreMemberSeed[] }) {
    const [selectedMember, setSelectedMember] = useState<CoreMemberSeed | null>(null);
    const [activeCategory, setActiveCategory] = useState('all');

    const categories = [
        { id: 'all', label: 'എല്ലാവരും', icon: <Users className="w-4 h-4" /> },
        { id: 'leadership', label: 'നേതൃത്വം', icon: <Award className="w-4 h-4" /> },
        { id: 'secretaries', label: 'സെക്രട്ടറിമാർ', icon: <Briefcase className="w-4 h-4" /> },
        { id: 'coordinators', label: 'കോർഡിനേറ്റർമാർ', icon: <Target className="w-4 h-4" /> },
    ];

    const filteredMembers =
        activeCategory === 'all'
            ? initialMembers
            : initialMembers.filter((member) => member.category === activeCategory);

    return (
        <section className="min-h-screen bg-background py-20 sm:py-32">
            <div className="container mx-auto px-4 sm:px-6">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold tracking-widest text-sm mb-4 block">
                        നേതൃനിര
                    </span>
                    <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white mb-6 tracking-wide leading-[1.3]">
                        കോർ <span className="text-slate-400 dark:text-slate-600">കമ്മിറ്റി</span>
                    </h2>
                    <p className="text-lg text-slate-600 dark:text-slate-400 leading-[1.85]">
                        SUHBA-യുടെ മൂല്യങ്ങളും ലക്ഷ്യങ്ങളും ഉയർത്തിപ്പിടിക്കാൻ അഹോരാത്രം പ്രവർത്തിക്കുന്ന വിദ്യാർത്ഥി നേതാക്കളെ പരിചയപ്പെടൂ.
                    </p>
                </div>

                <div className="flex flex-wrap justify-center gap-3 mb-16">
                    {categories.map((category) => (
                        <button
                            key={category.id}
                            onClick={() => setActiveCategory(category.id)}
                            className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm transition-all duration-300 ${
                                activeCategory === category.id
                                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
                            }`}
                        >
                            {category.icon}
                            {category.label}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    <AnimatePresence mode="popLayout">
                        {filteredMembers.map((member, index) => (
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
