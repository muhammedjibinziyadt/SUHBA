'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpDown, Building2, Hash, Loader2, MapPin, Phone, Search, UserCheck, X } from 'lucide-react';
import type { PublicDarsItem } from '@/lib/public-magazine-data';

function toTelHref(phone: string): string {
    return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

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
                <div className="w-full md:w-2/5 h-56 md:h-auto min-h-[240px] relative bg-slate-950 shrink-0">
                    {dars.image ? (
                        <img
                            src={dars.image}
                            alt={dars.name}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950">
                            <Building2 className="w-16 h-16 text-emerald-500/60" />
                            {typeof dars.serialNumber === 'number' && (
                                <span className="text-xs font-bold tracking-widest text-emerald-400/90 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                    No. {dars.serialNumber}
                                </span>
                            )}
                        </div>
                    )}
                    <div className="absolute top-4 left-4 md:hidden">
                        <span className="bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
                            {typeof dars.serialNumber === 'number' ? `No. ${dars.serialNumber} • SUFFA DARS` : 'SUFFA DARS'}
                        </span>
                    </div>
                </div>

                <div className="flex-1 p-8 md:p-10 relative">
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                        <X className="w-5 h-5 text-slate-500" />
                    </button>

                    <div className="mb-6 pr-8">
                        <span className="hidden md:inline-block bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-3">
                            {typeof dars.serialNumber === 'number' ? `No. ${dars.serialNumber} • SUFFA DARS` : 'SUFFA DARS'}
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
                                            <span className="block text-xs text-slate-400">ഉസ്താദ്</span>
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
                                    <div className="flex items-center gap-3 text-base font-medium text-emerald-600 dark:text-emerald-400">
                                        <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
                                        <a
                                            href={toTelHref(dars.phoneNumber)}
                                            className="hover:underline transition-colors"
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
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'serial' | 'name'>('serial');
    const [queryResult, setQueryResult] = useState<{ key: string; items: PublicDarsItem[] } | null>(null);

    const trimmedQuery = searchQuery.trim();
    const isDefaultView = !trimmedQuery && sortBy === 'serial';
    const currentKey = `${sortBy}:${trimmedQuery}`;
    const searching = !isDefaultView && queryResult?.key !== currentKey;
    const items = isDefaultView
        ? darsList
        : queryResult?.key === currentKey
        ? queryResult.items
        : darsList;

    useEffect(() => {
        if (isDefaultView) return;

        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const params = new URLSearchParams();
                if (trimmedQuery) params.set('q', trimmedQuery);
                params.set('sort', sortBy);
                const res = await fetch(`/api/dars?${params.toString()}`, {
                    signal: controller.signal,
                });
                if (!res.ok) {
                    if (!controller.signal.aborted) {
                        setQueryResult({ key: currentKey, items: darsList });
                    }
                    return;
                }
                const json = await res.json();
                if (!controller.signal.aborted) {
                    setQueryResult({
                        key: currentKey,
                        items: json?.success && Array.isArray(json.data) ? json.data : darsList,
                    });
                }
            } catch (err) {
                if ((err as { name?: string })?.name !== 'AbortError') {
                    console.error('Dars search failed:', err);
                    setQueryResult({ key: currentKey, items: darsList });
                }
            }
        }, trimmedQuery ? 220 : 0);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [isDefaultView, trimmedQuery, sortBy, currentKey]);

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
                    className="text-center max-w-3xl mx-auto mb-10 sm:mb-12"
                >
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white tracking-wide leading-[1.3] mb-4">
                        ദർസ് <span className="text-emerald-600">സ്ഥാപനങ്ങൾ</span>
                    </h1>
                    <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-[1.85]">
                        41 ദർസ് സ്ഥാപനങ്ങളുടെ വിവരങ്ങളും ബന്ധപ്പെടാനുള്ള സൗകര്യവും.
                    </p>
                </motion.div>

                {/* Database-backed Search & Sort Bar */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 mb-6 shadow-sm">
                    <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
                        <div className="relative flex-1">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="ക്രമ നമ്പർ, ദർസ് പേര്, ഉസ്താദ്, ഫോൺ നമ്പർ തിരയുക..."
                                aria-label="ദർസ് സ്ഥാപനങ്ങൾ തിരയുക"
                                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none transition-colors"
                            />
                            {searching && (
                                <Loader2 className="w-4 h-4 text-emerald-600 animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" />
                            )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between md:justify-end gap-2">
                            <div className="inline-flex items-center gap-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-1">
                                <span className="inline-flex items-center gap-1 px-2 text-xs text-slate-500 dark:text-slate-400">
                                    <ArrowUpDown className="w-3.5 h-3.5" />
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setSortBy('serial')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                        sortBy === 'serial'
                                            ? 'bg-emerald-600 text-white'
                                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                                    }`}
                                >
                                    ക്രമ നമ്പർ
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSortBy('name')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                        sortBy === 'name'
                                            ? 'bg-emerald-600 text-white'
                                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                                    }`}
                                >
                                    പേര് ക്രമം
                                </button>
                            </div>

                            <span className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 px-2">
                                ആകെ {items.length} ദർസുകൾ
                            </span>
                        </div>
                    </div>
                </div>

                {/* Directory Results */}
                {items.length === 0 ? (
                    <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-10 text-center">
                        <Building2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto mb-3 opacity-80" />
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 leading-[1.4]">
                            {searchQuery.trim() ? 'അനുയോജ്യമായ ദർസുകൾ കണ്ടെത്തിയില്ല' : 'ദർസ് കേന്ദ്രങ്ങൾ ഉടൻ ചേർക്കുന്നതാണ്'}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-[1.8]">
                            {searchQuery.trim()
                                ? 'മറ്റൊരു പേരോ ഫോൺ നമ്പറോ നൽകി തിരയുക.'
                                : 'അഡ്മിൻ പോർട്ടലിൽ നിന്ന് പുതിയ ദർസ് വിവരങ്ങൾ ചേർത്താൽ ഇവിടെ പ്രദർശിപ്പിക്കുന്നതാണ്.'}
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Desktop Table Layout */}
                        <div className="hidden md:block bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                            <th className="py-4 px-5 w-20 text-center">No</th>
                                            <th className="py-4 px-5">ദർസിന്റെ പേര്</th>
                                            <th className="py-4 px-5">ഉസ്താദിന്റെ പേര്</th>
                                            <th className="py-4 px-5 w-56">ഫോൺ നമ്പർ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                                        {items.map((dars, index) => (
                                            <tr
                                                key={dars._id}
                                                onClick={() => setSelectedDars(dars)}
                                                tabIndex={0}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' || e.key === ' ') {
                                                        e.preventDefault();
                                                        setSelectedDars(dars);
                                                    }
                                                }}
                                                className="group cursor-pointer hover:bg-emerald-50/60 dark:hover:bg-slate-800/50 transition-colors"
                                            >
                                                <td className="py-4 px-5 text-center">
                                                    <span className="inline-flex items-center justify-center min-w-[2rem] h-8 px-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/50 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                                        {typeof dars.serialNumber === 'number' ? dars.serialNumber : index + 1}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-5">
                                                    <span className="text-sm lg:text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-[1.4]">
                                                        {dars.name}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-5">
                                                    <span className="inline-flex items-center gap-2 text-sm lg:text-base text-slate-700 dark:text-slate-300 leading-[1.4]">
                                                        <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                                        <span>{dars.usthadName || '—'}</span>
                                                    </span>
                                                </td>
                                                <td className="py-4 px-5">
                                                    {dars.phoneNumber ? (
                                                        <a
                                                            href={toTelHref(dars.phoneNumber)}
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="inline-flex items-center gap-2 text-sm lg:text-base font-semibold text-emerald-600 dark:text-emerald-400 hover:underline whitespace-nowrap"
                                                        >
                                                            <Phone className="w-4 h-4 shrink-0" />
                                                            <span>{dars.phoneNumber}</span>
                                                        </a>
                                                    ) : (
                                                        <span className="text-slate-400">—</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Mobile Responsive Cards */}
                        <div className="md:hidden grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {items.map((dars, index) => (
                                <motion.div
                                    key={dars._id}
                                    initial={{ opacity: 0, y: 12 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.2, delay: Math.min(index * 0.01, 0.12) }}
                                    onClick={() => setSelectedDars(dars)}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            setSelectedDars(dars);
                                        }
                                    }}
                                    className="group cursor-pointer bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:shadow-lg hover:border-emerald-500/50 transition-all duration-300 flex flex-col justify-between gap-3"
                                >
                                    <div>
                                        <div className="flex items-start gap-2.5 mb-2.5">
                                            <span className="inline-flex items-center justify-center min-w-[2rem] h-7 px-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-800/50 text-xs font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                                                {typeof dars.serialNumber === 'number' ? dars.serialNumber : index + 1}
                                            </span>
                                            <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-[1.4] break-words">
                                                {dars.name}
                                            </h3>
                                        </div>

                                        {dars.usthadName && (
                                            <p className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                                                <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                                <span className="font-medium leading-[1.45] break-words">{dars.usthadName}</span>
                                            </p>
                                        )}
                                    </div>

                                    {dars.phoneNumber && (
                                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                                            <a
                                                href={toTelHref(dars.phoneNumber)}
                                                onClick={(e) => e.stopPropagation()}
                                                className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/50 px-3 py-2 rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors"
                                            >
                                                <Phone className="w-4 h-4 shrink-0" />
                                                <span>{dars.phoneNumber}</span>
                                            </a>
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                        </div>
                    </>
                )}
            </div>

            <AnimatePresence>
                {selectedDars && (
                    <DarsModal dars={selectedDars} onClose={() => setSelectedDars(null)} />
                )}
            </AnimatePresence>
        </section>
    );
}
