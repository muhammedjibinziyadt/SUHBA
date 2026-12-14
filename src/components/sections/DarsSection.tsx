'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Building2, MapPin, Phone, UserCheck } from 'lucide-react';
import type { PublicDarsItem } from '@/lib/public-magazine-data';

export default function DarsSection({ darsList = [] }: { darsList?: PublicDarsItem[] }) {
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
                                    className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:shadow-xl hover:border-emerald-500/50 transition-all duration-300 flex flex-col justify-between"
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
                                                            className="font-medium truncate hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                                                        >
                                                            {dars.phoneNumber}
                                                        </a>
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="px-3.5 pb-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80">
                                        <Link
                                            href={`/magazine?darsId=${encodeURIComponent(dars._id)}`}
                                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                                        >
                                            <span>രചനകൾ</span>
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </Link>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
