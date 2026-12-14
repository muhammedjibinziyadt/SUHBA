// src/components/sections/TestimonialsSection.tsx
'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Quote, ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'

const placeholderImage = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23cbd5e1'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%2364748b' font-family='sans-serif' font-size='14'%3EUser%3C/text%3E%3C/svg%3E";

const testimonials = [
  {
    id: 1,
    name: "അബ്ദുല്ല റഹ്മാൻ",
    role: "പൂർവ്വ വിദ്യാർത്ഥി, 2023 ബാച്ച്",
    image: placeholderImage,
    quote: "എന്റെ പഠനയാത്രയെ മാത്രമല്ല, എന്റെ വ്യക്തിത്വത്തെയും രൂപപ്പെടുത്തിയത് SUHBA ആണ്. ഇവിടെ നിന്ന് ലഭിച്ച മൂല്യങ്ങളും മാർഗ്ഗനിർദ്ദേശവും സാഹോദര്യവും ജീവിതത്തിൽ എന്നും വഴികാട്ടിയാണ്.",
    achievement: "ഇസ്‌ലാമിക് സ്റ്റഡീസിൽ ബിരുദാനന്തര ബിരുദം"
  },
  {
    id: 2,
    name: "മുഹമ്മദ് ഫവാസ്",
    role: "വിദ്യാർത്ഥി, സാഹിത്യ വിഭാഗം",
    image: placeholderImage,
    quote: "സാഹിത്യ വിഭാഗത്തിന്റെ ഭാഗമായത് എന്റെ സർഗ്ഗാത്മക കഴിവുകളെ വളർത്തി. പ്രോത്സാഹനവും മികച്ച മാർഗ്ഗനിർദ്ദേശവും എന്റെ ആദ്യ കവിതാസമാഹാരം പ്രസിദ്ധീകരിക്കാൻ സഹായിച്ചു.",
    achievement: "കൃതി പ്രസിദ്ധീകരിച്ച എഴുത്തുകാരൻ"
  },
  {
    id: 3,
    name: "ഡോ. ഹസൻ അലി",
    role: "അധ്യാപകൻ",
    image: placeholderImage,
    quote: "SUHBA-യിലെ വിദ്യാർത്ഥികളോടൊപ്പം പ്രവർത്തിക്കുന്നത് പ്രചോദനാത്മകമാണ്. പഠനത്തോടുള്ള അവരുടെ അർപ്പണബോധവും മൂല്യങ്ങളും അവരെ സമൂഹത്തിന് മുതൽക്കൂട്ടാക്കുന്നു.",
    achievement: "പ്രൊഫസർ"
  },
  {
    id: 4,
    name: "ഉമർ ഖലീൽ",
    role: "പൂർവ്വ വിദ്യാർത്ഥി, 2022 ബാച്ച്",
    image: placeholderImage,
    quote: "സാമൂഹിക സേവന പ്രവർത്തനങ്ങൾ സമൂഹത്തിന് തിരിച്ചുനൽകുന്നതിന്റെ പ്രാധാന്യം എന്നെ പഠിപ്പിച്ചു. ഇവിടെ നിന്ന് നേടിയ കഴിവുകൾ വിദ്യാഭ്യാസ സേവനത്തിനായി സ്വന്തം സംരംഭം തുടങ്ങാൻ എന്നെ സഹായിച്ചു.",
    achievement: "സാമൂഹിക സംരംഭകൻ"
  }
]

const TestimonialsSection = () => {
  const [currentIndex, setCurrentIndex] = useState(0)

  const next = () => setCurrentIndex((prev) => (prev + 1) % testimonials.length)
  const prev = () => setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)

  return (
    <section className="py-24 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-wide leading-[1.3]">
            <span className="text-emerald-600">SUHBA</span>-യുടെ ശബ്ദം
          </h2>
        </div>

        <div className="relative">
          <div className="overflow-hidden min-h-[400px] flex items-center justify-center">
            <AnimatePresence mode='wait'>
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="text-center max-w-3xl px-6"
              >
                <Quote className="w-12 h-12 mx-auto text-emerald-500/20 mb-8" />
                <blockquote className="text-xl sm:text-2xl md:text-3xl font-normal leading-[1.8] text-slate-800 dark:text-slate-200 mb-10">
                  "{testimonials[currentIndex].quote}"
                </blockquote>
                <div className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 relative rounded-full overflow-hidden bg-emerald-100">
                    <Image
                      src={testimonials[currentIndex].image}
                      alt={testimonials[currentIndex].name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="font-bold text-lg text-slate-900 dark:text-white">
                      {testimonials[currentIndex].name}
                    </div>
                    <div className="text-sm font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                      {testimonials[currentIndex].role}
                    </div>
                    <div className="text-xs text-slate-500">
                      {testimonials[currentIndex].achievement}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex justify-center gap-4 mt-8">
            <button onClick={prev} aria-label="മുമ്പത്തേത്" className="p-3 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
              <ChevronLeft className="w-6 h-6 text-slate-600 dark:text-slate-400" />
            </button>
            <div className="flex gap-2 items-center">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  aria-label={`അഭിപ്രായം ${i + 1}`}
                  className={`w-2 h-2 rounded-full transition-all ${i === currentIndex ? 'bg-emerald-600 w-6' : 'bg-slate-300 dark:bg-slate-700'}`}
                />
              ))}
            </div>
            <button onClick={next} aria-label="അടുത്തത്" className="p-3 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
              <ChevronRight className="w-6 h-6 text-slate-600 dark:text-slate-400" />
            </button>
          </div>
        </div>

      </div>
    </section>
  )
}

export default TestimonialsSection
