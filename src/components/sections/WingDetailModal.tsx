'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    ArrowRight,
    Award,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Phone,
    Sparkles,
    Target,
    TrendingUp,
    Users,
    X,
} from 'lucide-react';

export interface WingLeader {
    name: string;
    image: string;
    department: string;
    location?: string;
    phone: string;
}

export interface WingData {
    title: string;
    displayTitle?: string;
    description: string;
    fullDescription?: string;
    category: string;
    categoryLabel?: string;
    color: string;
    emoji: string;
    features: string[];
    image: string;
    chairman: WingLeader;
    convener: WingLeader;
    achievements: string[];
    established: string;
    totalMembers: number;
}

interface WingDetailModalProps {
    wing: WingData;
    filteredWings: WingData[];
    onSelectWing: (wing: WingData) => void;
    onClose: () => void;
}

export default function WingDetailModal({
    wing,
    filteredWings,
    onSelectWing,
    onClose,
}: WingDetailModalProps) {
    const router = useRouter();
    const currentIndex = filteredWings.findIndex((w) => w.title === wing.title);
    const hasPrevious = currentIndex > 0;
    const hasNext = currentIndex >= 0 && currentIndex < filteredWings.length - 1;

    useEffect(() => {
        const event = new CustomEvent('cursorColorChange', {
            detail: { color: wing.color },
        });
        window.dispatchEvent(event);

        return () => {
            const resetEvent = new CustomEvent('cursorColorChange', {
                detail: { color: 'from-emerald-500 to-teal-500' },
            });
            window.dispatchEvent(resetEvent);
        };
    }, [wing]);

    const handlePrevious = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (hasPrevious) {
            onSelectWing(filteredWings[currentIndex - 1]);
        }
    };

    const handleNext = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (hasNext) {
            onSelectWing(filteredWings[currentIndex + 1]);
        }
    };

    return (
        <div
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fadeIn overflow-y-auto"
            onClick={onClose}
        >
            {hasPrevious && (
                <button
                    onClick={handlePrevious}
                    aria-label="മുമ്പത്തെ വിഭാഗം"
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/90 dark:bg-slate-800/90 hover:bg-white dark:hover:bg-slate-800 shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110 z-50"
                >
                    <ChevronLeft className="w-6 h-6 text-slate-700 dark:text-slate-300" />
                </button>
            )}

            {hasNext && (
                <button
                    onClick={handleNext}
                    aria-label="അടുത്ത വിഭാഗം"
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/90 dark:bg-slate-800/90 hover:bg-white dark:hover:bg-slate-800 shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110 z-50"
                >
                    <ChevronRight className="w-6 h-6 text-slate-700 dark:text-slate-300" />
                </button>
            )}

            <div
                className="bg-white dark:bg-slate-900 rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-slideUp my-8 border border-slate-200 dark:border-slate-800 relative"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="sticky top-0 right-0 z-20 flex justify-end p-4 pointer-events-none">
                    <button
                        onClick={onClose}
                        aria-label="അടയ്ക്കുക"
                        className="pointer-events-auto bg-white dark:bg-slate-800 rounded-full p-2 shadow-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                        <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                    </button>
                </div>

                <div className="px-6 md:px-10 pb-10 -mt-14">
                    <div className="flex flex-col md:flex-row gap-8 mb-10 items-start">
                        <div className="w-full md:w-1/3 aspect-[4/3] relative rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            <img src={wing.image} alt={wing.displayTitle || wing.title} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 space-y-4 pt-4">
                            <div className="flex items-center gap-3">
                                <span className="text-4xl">{wing.emoji}</span>
                                <div className="px-3 py-1 rounded-full text-xs font-bold tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                                    {wing.categoryLabel || wing.category}
                                </div>
                            </div>
                            <h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white tracking-wide leading-[1.3]">
                                {wing.displayTitle || wing.title}
                            </h2>
                            <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                                <span className="flex items-center gap-1">
                                    <Calendar className="w-4 h-4" /> സ്ഥാപിതം {wing.established}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Users className="w-4 h-4" /> {wing.totalMembers} അംഗങ്ങൾ
                                </span>
                            </div>
                            <p className="text-lg text-slate-700 dark:text-slate-300 leading-[1.85] max-w-2xl">
                                {wing.fullDescription || wing.description}
                            </p>
                            {wing.title === 'Al-Muneer' && (
                                <button
                                    onClick={() => router.push('/prebook')}
                                    className="mt-6 px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2 group"
                                >
                                    <span>പ്രീ-ബുക്കിംഗ് ആരംഭിച്ചു</span>
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-12">
                        <div className="space-y-6">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                                <Award className="w-5 h-5 text-emerald-600" /> നേതൃത്വം
                            </h3>
                            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-200 dark:border-slate-700">
                                <div className="text-xs font-bold tracking-widest text-slate-400 mb-4">ചെയർമാൻ</div>
                                <div className="flex items-center gap-4">
                                    <img
                                        src={wing.chairman.image}
                                        alt={wing.chairman.name}
                                        className="w-16 h-16 rounded-full object-cover border-2 border-white dark:border-slate-600"
                                    />
                                    <div>
                                        <div className="font-bold text-lg text-slate-900 dark:text-white">{wing.chairman.name}</div>
                                        <div className="text-sm text-slate-500">{wing.chairman.department}</div>
                                        <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                                            <Phone className="w-3 h-3" /> {wing.chairman.phone}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-200 dark:border-slate-700">
                                <div className="text-xs font-bold tracking-widest text-slate-400 mb-4">കൺവീനർ</div>
                                <div className="flex items-center gap-4">
                                    <img
                                        src={wing.convener.image}
                                        alt={wing.convener.name}
                                        className="w-16 h-16 rounded-full object-cover border-2 border-white dark:border-slate-600"
                                    />
                                    <div>
                                        <div className="font-bold text-lg text-slate-900 dark:text-white">{wing.convener.name}</div>
                                        <div className="text-sm text-slate-500">{wing.convener.department}</div>
                                        <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                                            <Phone className="w-3 h-3" /> {wing.convener.phone}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-8">
                            <div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 mb-4">
                                    <TrendingUp className="w-5 h-5 text-emerald-600" /> നേട്ടങ്ങൾ
                                </h3>
                                <ul className="space-y-3">
                                    {wing.achievements.map((item, idx) => (
                                        <li key={idx} className="flex gap-3 text-slate-600 dark:text-slate-300 text-sm">
                                            <Sparkles className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 mb-4">
                                    <Target className="w-5 h-5 text-emerald-600" /> ശ്രദ്ധാ മേഖലകൾ
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {wing.features.map((feature, index) => (
                                        <span
                                            key={index}
                                            className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-sm font-medium border border-slate-200 dark:border-slate-700"
                                        >
                                            {feature}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
