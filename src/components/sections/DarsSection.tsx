'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Building2, Hash, MapPin, Phone, UserCheck, X } from 'lucide-react';
import type { PublicDarsItem } from '@/lib/public-magazine-data';

function DarsModal({
    dars,
    onClose,
}: {
    dars: PublicDarsItem;
    onClose: () => void;
}) {
    const locationText = [dars.place, dars.district].filter(Boolean).join(', ');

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
                <div className="w-full md:w-2/5 h-64 md:h-auto min-h-[260px] relative bg-slate-950 shrink-0">
                    {dars.image ? (
                        <img
                            src={dars.image}
                            alt={dars.name}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950">
                            <Building2 className="w-16 h-16 text-emerald-500/60" />
                        </div>
                    )}
                    <div className="absolute top-4 left-4 md:hidden">
                        <span className="bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
                            SUFFA DARS
                        </span>
                    </div>
                </div>

                <div className="flex-1 p-8 md:p-10 relative">
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                    >
                        <X className="w-5 h-5 text-slate-500" />
                    </button>

                    <div className="mb-6 pr-8">
                        <span className="hidden md:inline-block bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-3">
                            SUFFA DARS
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2 leading-[1.3]">
                            {dars.name}
                        </h2>
                        {locationText && (
                            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm">
                                <MapPin className="w-4 h-4 shrink-0" />
                                <span>{locationText}</span>
                            </div>
                        )}
                    </div>

                    {dars.description && (
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-8">
                            {dars.description}
                        </p>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                            <h4 className="font-bold text-slate-900 dark:text-white mb-3 text-sm uppercase tracking-wider">
                                ദർസ് വിവരങ്ങൾ
                            </h4>
                            <div className="space-y-3">
                                {dars.usthadName && (
                                    <div className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                                        <UserCheck className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                                        <div>
                                            <span className="block text-xs text-slate-400">മുദരിസ് / ഉസ്താദ്</span>
                                            <span className="font-medium">{dars.usthadName}</span>
                                        </div>
                                    </div>
                                )}
                                {dars.darsCode && (
                                    <div className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                                        <Hash className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                                        <div>
                                            <span className="block text-xs text-slate-400">ദർസ് കോഡ്</span>
                                            <span className="font-medium">{dars.darsCode}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <h4 className="font-bold text-slate-900 dark:text-white mb-3 text-sm uppercase tracking-wider">
                                ബന്ധപ്പെടാൻ
                            </h4>
                            <div className="space-y-3">
                                {locationText && (
                                    <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                                        <MapPin className="w-4 h-4 text-emerald-500 shrink-0" />
                                        <span>{locationText}</span>
                                    </div>
                                )}
                                {dars.phoneNumber && (
                                    <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                                        <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
                                        <a
                                            href={`tel:${dars.phoneNumber}`}
                                            className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                                        >
                                            {dars.phoneNumber}
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

export default function DarsSection({ darsList = [] }: { darsList?: PublicDarsItem[] }) {
    const [selectedDars, setSelectedDars] = useState<PublicDarsItem | null>(null);

    useEffect(() => {
        if (!selectedDars) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setSelectedDars(null);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedDars]);

    return (
        <section className="relative py-24 sm:py-32 bg-background overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-center max-w-3xl mx-auto mb-12 sm:mb-14"
                >
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white tracking-wide leading-[1.3]">
                        സുഫ്ഫ <span className="text-emerald-600">ദർസുകൾ</span>
                    </h1>
                </motion.div>

                {/* Dynamic Dars Directory Card Grid */}
                <div>
                    {darsList.length > 0 && (
                        <div className="flex justify-end mb-5">
                            <span className="text-sm text-slate-500 dark:text-slate-400">
                                ആകെ {darsList.length} ദർസുകൾ
                            </span>
                        </div>
                    )}

                    {darsList.length === 0 ? (
                        <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-10 text-center">
                            <Building2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto mb-3 opacity-80" />
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 leading-[1.4]">
                                ദർസ് കേന്ദ്രങ്ങൾ ഉടൻ ചേർക്കുന്നതാണ്
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-[1.8]">
                                അഡ്മിൻ പോർട്ടലിൽ നിന്ന് പുതിയ ദർസ് വിവരങ്ങളും ഫോട്ടോയും ചേർത്താൽ ഇവിടെ കാർഡുകളായി പ്രദർശിപ്പിക്കുന്നതാണ്.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            {darsList.map((dars, index) => (
                                <motion.div
                                    key={dars._id}
                                    initial={{ opacity: 0, y: 16 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.25, delay: Math.min(index * 0.01, 0.15) }}
                                    onClick={() => setSelectedDars(dars)}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            setSelectedDars(dars);
                                        }
                                    }}
                                    className="group cursor-pointer bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:shadow-xl hover:border-emerald-500/50 transition-all duration-300 flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="relative h-32 sm:h-36 overflow-hidden bg-slate-950">
                                            {dars.image ? (
                                                <img
                                                    src={dars.image}
                                                    alt={dars.name}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950">
                                                    <Building2 className="w-8 h-8 text-emerald-500/60" />
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

                                            {(dars.place || dars.district) && (
                                                <div className="absolute top-2 left-2 right-2">
                                                    <span className="inline-flex items-center gap-1 bg-white/90 dark:bg-slate-900/90 backdrop-blur text-slate-900 dark:text-white text-[10px] font-semibold px-2 py-0.5 rounded-full max-w-full truncate">
                                                        <MapPin className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                                        <span className="truncate">{[dars.place, dars.district].filter(Boolean).join(', ')}</span>
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="p-3.5">
                                            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-[1.35] truncate" title={dars.name}>
                                                {dars.name}
                                            </h3>

                                            <div className="space-y-1.5 text-xs">
                                                {dars.usthadName && (
                                                    <p className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 min-w-0" title={dars.usthadName}>
                                                        <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                                        <span className="truncate font-medium">{dars.usthadName}</span>
                                                    </p>
                                                )}

                                                {dars.phoneNumber && (
                                                    <p className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 min-w-0">
                                                        <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                                        <a
                                                            href={`tel:${dars.phoneNumber}`}
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="font-medium truncate hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                                                        >
                                                            {dars.phoneNumber}
                                                        </a>
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <AnimatePresence>
                {selectedDars && (
                    <DarsModal dars={selectedDars} onClose={() => setSelectedDars(null)} />
                )}
            </AnimatePresence>
        </section>
    );
}
