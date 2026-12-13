'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    ArrowRight,
    BookOpen,
    Compass,
    GraduationCap,
    HeartHandshake,
    Sparkles,
    Users,
} from 'lucide-react';

const SUFFA_PILLARS = [
    {
        icon: BookOpen,
        title: 'ഖുർആൻ & ഹദീസ് പഠനം',
        description:
            'പരമ്പരാഗത ദർസ് സമ്പ്രദായത്തിൽ തഫ്സീർ, ഹദീസ്, ഫിഖ്ഹ്, അഖീദ എന്നീ ശാസ്ത്രശാഖകളിൽ ആഴത്തിലുള്ള അറിവ് നേടുന്നു.',
        accent: 'from-emerald-500 to-teal-500',
    },
    {
        icon: GraduationCap,
        title: 'സമന്വയ വിദ്യാഭ്യാസം',
        description:
            'ഇസ്‌ലാമിക വിജ്ഞാനത്തോടൊപ്പം സമകാലിക അക്കാദമിക് പഠനവും ഭാഷാ-സാഹിത്യ നൈപുണ്യവും സമന്വയിപ്പിച്ചുള്ള പാഠ്യപദ്ധതി.',
        accent: 'from-blue-500 to-indigo-500',
    },
    {
        icon: Users,
        title: 'സഹവാസവും ഗുരുശിഷ്യ ബന്ധവും',
        description:
            'അഹ്‌ലുസ്സുഫ്ഫയുടെ മാതൃകയിൽ പണ്ഡിതരുടെ നേരിട്ടുള്ള ശിക്ഷണത്തിൽ സ്വഭാവ രൂപീകരണവും ആത്മീയ വളർച്ചയും.',
        accent: 'from-purple-500 to-pink-500',
    },
    {
        icon: HeartHandshake,
        title: 'സാമൂഹിക സേവനവും നേതൃത്വവും',
        description:
            'പ്രബോധന, ജീവകാരുണ്യ, സാംസ്കാരിക മേഖലകളിൽ സമൂഹത്തിന് മാതൃകയാകുന്ന പണ്ഡിത-വിദ്യാർത്ഥി നേതൃത്വത്തെ വാർത്തെടുക്കുന്നു.',
        accent: 'from-amber-500 to-orange-500',
    },
];

const SUFFA_HIGHLIGHTS = [
    {
        icon: Compass,
        title: 'അഹ്‌ലുസ്സുഫ്ഫയുടെ പൈതൃകം',
        text: 'വിജ്ഞാന സമ്പാദനത്തിനും ആത്മീയ ശിക്ഷണത്തിനും സമർപ്പിക്കപ്പെട്ട പ്രവാചകാനുചരന്മാരുടെ പാത പിന്തുടരുന്ന ദർസ് സംവിധാനം.',
    },
    {
        icon: Sparkles,
        title: 'ഏകോപിത കൂട്ടായ്മ (SUHBA)',
        text: 'വിവിധ സുഫ്ഫ ദർസ് കേന്ദ്രങ്ങളിലെ വിദ്യാർത്ഥികളെ ഏകോപിപ്പിച്ച് വിജ്ഞാന-സേവന പ്രവർത്തനങ്ങൾ ശക്തിപ്പെടുത്തുന്നു.',
    },
];

export default function SuffaSection() {
    return (
        <section className="relative py-24 sm:py-32 bg-background overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-center max-w-3xl mx-auto mb-16 sm:mb-20"
                >
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold tracking-widest text-sm mb-4 block">
                        അഹ്‌ലുസ്സുഫ്ഫയുടെ വിജ്ഞാന വഴി
                    </span>
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white mb-6 tracking-wide leading-[1.3]">
                        സുഫ്ഫ <span className="text-emerald-600">ദർസ്</span> ദർശനം
                    </h1>
                    <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 leading-[1.9]">
                        പാരമ്പര്യ ദർസ് വിജ്ഞാനത്തിന്റെ കരുത്തും ആധുനിക വിദ്യാഭ്യാസത്തിന്റെ വെളിച്ചവും സമന്വയിപ്പിക്കുന്ന സുഫ്ഫ സംവിധാനത്തെക്കുറിച്ച് അറിയുക.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-16">
                    {SUFFA_PILLARS.map((pillar, index) => (
                        <motion.div
                            key={pillar.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.08 }}
                            className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 hover:border-emerald-500/40 transition-all"
                        >
                            <div className={`inline-flex p-3.5 rounded-2xl bg-gradient-to-r ${pillar.accent} text-white shadow-lg mb-6`}>
                                <pillar.icon className="w-6 h-6" />
                            </div>
                            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-3 leading-[1.4]">
                                {pillar.title}
                            </h2>
                            <p className="text-slate-600 dark:text-slate-400 leading-[1.85] text-sm sm:text-base">
                                {pillar.description}
                            </p>
                        </motion.div>
                    ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
                    {SUFFA_HIGHLIGHTS.map((item) => (
                        <div
                            key={item.title}
                            className="flex items-start gap-4 p-6 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40"
                        >
                            <div className="p-3 rounded-xl bg-emerald-600 text-white shrink-0">
                                <item.icon className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5 leading-[1.4]">
                                    {item.title}
                                </h3>
                                <p className="text-sm text-slate-600 dark:text-slate-400 leading-[1.8]">
                                    {item.text}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="text-center bg-slate-900 dark:bg-slate-900/90 text-white rounded-3xl p-8 sm:p-12 border border-slate-800">
                    <h2 className="text-2xl sm:text-3xl font-bold mb-4 leading-[1.4]">
                        സുഫ്ഫ ദർസ് കേന്ദ്രങ്ങൾ കാണാം
                    </h2>
                    <p className="text-slate-300 max-w-2xl mx-auto mb-8 leading-[1.85]">
                        കേരളത്തിലുടനീളമുള്ള സുഫ്ഫ ദർസ് ശാഖകളും വിവരങ്ങളും ബന്ധപ്പെടാനുള്ള നമ്പറുകളും കാണുക.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-4">
                        <Link
                            href="/dars"
                            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-4 rounded-full font-semibold transition-all shadow-lg hover:shadow-xl"
                        >
                            <span>ദർസുകൾ കാണുക</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                            href="/contact"
                            className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-full font-semibold transition-all border border-slate-700"
                        >
                            <span>ബന്ധപ്പെടുക</span>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
