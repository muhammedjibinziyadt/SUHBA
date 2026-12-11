'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'

const HeroSection = () => {
  return (
    <section className="font-outfit relative min-h-screen flex flex-col justify-center items-center bg-background overflow-hidden selection:bg-emerald-500/20">
      {/* Hero Background Image & Subtle Theme Overlay */}
      <Image
        src="/images/hero-bg.jpg"
        alt="SUHBA Background"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center opacity-70 dark:opacity-55 pointer-events-none select-none"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/45 via-background/25 to-background/95 pointer-events-none" />

      {/* Subtle Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="container px-4 md:px-6 relative z-10 flex items-center justify-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="space-y-6 max-w-5xl mx-auto drop-shadow-[0_2px_16px_rgba(0,0,0,0.35)]"
        >
          {/* Main Typography */}
          <div className="space-y-3">
            <h2 className="text-3xl sm:text-4xl md:text-[42px] font-medium text-emerald-600/80 dark:text-emerald-400/80 font-arabic tracking-wide">
              صحبة
            </h2>
            <h1 className="font-poppins text-6xl sm:text-8xl md:text-[136px] lg:text-[176px] font-black tracking-tight leading-[0.95] text-transparent bg-clip-text bg-gradient-to-b from-foreground to-foreground/60">
              SUHBA
            </h1>
          </div>

          {/* Minimal Description */}
              <div className="max-w-5xl mx-auto space-y-1 text-center">
                <p className="font-poppins text-[clamp(10px,2.8vw,22px)] font-bold tracking-normal uppercase text-foreground leading-tight whitespace-nowrap">
                  STUDENTS&apos; UNION OF SUFFA DARS COORDINATION
                </p>
                  <p className="font-poppins text-[clamp(10px,2.9vw,23px)] font-normal tracking-normal text-muted-foreground leading-tight whitespace-nowrap">
                    Students&apos; Union For Heritage And Base Of Ahlussufa
                  </p>
              </div>
            </motion.div>
          </div>
        </section >
        )
}

        export default HeroSection
