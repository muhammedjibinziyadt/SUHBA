'use client';

import { motion } from 'framer-motion';
import { Award, BookOpen, Calendar, Heart, Sparkles, Users } from 'lucide-react';
import { useSiteSettings } from '@/lib/providers/site-settings-provider';
import type { StatsConfig } from '@/lib/website-cms';

function resolveStatIcon(name: string) {
    switch (name) {
        case 'Calendar':
            return Calendar;
        case 'BookOpen':
            return BookOpen;
        case 'Award':
            return Award;
        case 'Heart':
            return Heart;
        case 'Sparkles':
            return Sparkles;
        default:
            return Users;
    }
}

const StatsSection = ({ initialConfig }: { initialConfig?: StatsConfig }) => {
    const { statsConfig: ctxStats } = useSiteSettings();
    const config = initialConfig || ctxStats;

    if (config.visible === false || !Array.isArray(config.items) || config.items.length === 0) {
        return null;
    }

    return (
        <section className="py-24 bg-slate-50 dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800">
            <div className="container mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 gap-y-12 max-w-4xl mx-auto">
                    {config.items.map((stat, index) => {
                        const Icon = resolveStatIcon(stat.icon);
                        return (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1, duration: 0.5 }}
                                className="text-center group"
                            >
                                <div className="flex justify-center mb-4 text-emerald-600/50 group-hover:text-emerald-600 transition-colors">
                                    <Icon className="w-6 h-6" />
                                </div>
                                <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">
                                    {stat.value}
                                </div>
                                <div className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                                    {stat.label}
                                </div>
                                <div className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                                    {stat.desc}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default StatsSection;
