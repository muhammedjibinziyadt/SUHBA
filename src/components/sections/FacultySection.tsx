// src/components/sections/FacultySection.tsx
'use client'

import React from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

// Faculty Data
const faculty = [
    { name: 'അലിക്കുട്ടി മുസ്‌ലിയാർ', role: 'പ്രിൻസിപ്പൽ', image: '/usd-img/ali-kutty-usthad.webp' },
    { name: 'കോട്ടുമല ഉസ്താദ്', role: 'വൈസ് പ്രിൻസിപ്പൽ', image: '/usd-img/kottumala-usthad.webp' },
    { name: 'അബ്ദുൽ ലത്തീഫ് ഫൈസി', role: 'പ്രൊഫസർ', image: '/usd-img/bappu-usthad.webp' },
    { name: 'ഹംസ ഫൈസി അൽ ഹൈതമി', role: 'പ്രൊഫസർ', image: '/usd-img/haithami-usthad.webp' },
    { name: 'അലവി ഫൈസി', role: 'പ്രൊഫസർ', image: '/usd-img/alavi-usthad.webp' },
    { name: 'സിയാവുദ്ദീൻ ഫൈസി', role: 'പ്രൊഫസർ', image: '/usd-img/ziyaudheen-usthad.webp' },
    { name: 'ഒ.ടി. മുസ്തഫ ഫൈസി', role: 'പ്രൊഫസർ', image: '/usd-img/ot-usthad.webp' },
    { name: 'മുഹമ്മദ് അലി ശിഹാബ് ഫൈസി', role: 'പ്രൊഫസർ', image: '/usd-img/koomanna-usthad.webp' },
];

const FacultySection = () => {
    return (
        <section id="faculty" className="py-24 sm:py-32 bg-background">
            <div className="container mx-auto px-4 sm:px-6 max-w-7xl">

                {/* Minimal Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
                    <div className="space-y-4">
                        <span className="text-sm font-semibold tracking-[0.2em] text-emerald-600 dark:text-emerald-500">
                            നേതൃത്വം
                        </span>
                        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-wide text-foreground leading-[1.3]">
                            ആദരണീയ <br /> ഗുരുനാഥന്മാർ
                        </h2>
                    </div>

                    <a href="https://jamianooriya.in/faculties/" target="_blank" rel="noopener noreferrer" className="group flex items-center gap-2 text-sm font-bold tracking-wider text-emerald-600 hover:text-emerald-700 transition-colors pb-2 md:pb-4 border-b border-transparent hover:border-emerald-600/20">
                        മുഴുവൻ അധ്യാപകരെയും കാണുക
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </a>
                </div>

                {/* Clean Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
                    {faculty.map((member, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.05, duration: 0.5 }}
                            className="group"
                        >
                            <div className="relative aspect-square w-full mb-6 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-900">
                                <Image
                                    src={member.image}
                                    alt={member.name}
                                    fill
                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                    className="object-cover transition-all duration-700 group-hover:scale-105 filter grayscale hover:grayscale-0"
                                />
                                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
                            </div>

                            <h3 className="text-lg font-bold text-foreground leading-tight group-hover:text-emerald-600 transition-colors">
                                {member.name}
                            </h3>
                            <p className="text-sm text-muted-foreground font-medium mt-1">
                                {member.role}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default FacultySection
