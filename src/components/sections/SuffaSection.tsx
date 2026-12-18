'use client';

import { motion } from 'framer-motion';

export default function SuffaSection() {
    return (
        <section className="relative py-28 sm:py-36 bg-background overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-center"
                >
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white mb-10 tracking-wide leading-[1.3]">
                        സുഫ്ഫ
                    </h1>
                    <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-300 leading-[2.05] text-justify sm:text-center">
                        മലപ്പുറം മേൽമുറിയിലെ പ്രശസ്തമായ ആലത്തൂർപടി ദർസിന്റെ പൂർവ്വ വിദ്യാർത്ഥി സംഘടനയാണ് സുഫ്ഫ (SUFFA - Scholars&apos; Union For Fundamental Activities). പൂർവ്വ വിദ്യാർത്ഥികളുടെ കൂട്ടായ്മയ്ക്കപ്പുറം, ദർസിന്റെ അക്കാദമിക്-സാംസ്കാരിക മുന്നേറ്റങ്ങളിൽ സുഫ്ഫ സജീവമായി പ്രവർത്തിക്കുന്നു. ആദർശ പഠന ക്ലാസുകൾ, അനുസ്മരണ സമ്മേളനങ്ങൾ, പുസ്തക പ്രകാശനങ്ങൾ എന്നിവ സംഘടനയുടെ പ്രധാന പ്രവർത്തനങ്ങളാണ്. കൂടാതെ, ഏഴാം ക്ലാസ് കഴിഞ്ഞ വിദ്യാർത്ഥികൾക്കായി പരമ്പരാഗത കിതാബ് പഠനത്തോടൊപ്പം ഭാഷാ-ഭൗതിക വിദ്യാഭ്യാസവും നൽകുന്ന &apos;സുഫ്ഫ പ്രീ-ദർസ്&apos; (Suffa Pre-Dars) പോലുള്ള സംരംഭങ്ങൾക്കും ഇത് നേതൃത്വം നൽകുന്നു. ശൈഖുനാ ഡോ. സി.കെ. മുഹമ്മദ് അബ്ദുറഹ്മാൻ ഫൈസി അരിപ്രയുടെ നേതൃത്വത്തിലുള്ള ആലത്തൂർപടി ദർസിന്റെ ആശയപരവും വൈജ്ഞാനികവുമായ പ്രവർത്തനങ്ങളെ സമൂഹത്തിലേക്ക് എത്തിക്കുന്നതിൽ സുഫ്ഫ നിർണ്ണായക പങ്കുവഹിക്കുന്നു.
                    </p>
                </motion.div>
            </div>
        </section>
    );
}
