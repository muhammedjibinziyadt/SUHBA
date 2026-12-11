'use client'

import { motion } from 'framer-motion'

const HeroSection = () => {
  return (
    <section className="font-outfit relative min-h-screen flex flex-col justify-center items-center bg-background overflow-hidden selection:bg-emerald-500/20">
      {/* Subtle Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="container px-4 md:px-6 relative z-10 flex items-center justify-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="space-y-6 max-w-4xl mx-auto"
        >
          {/* Main Typography */}
          <div className="space-y-4">
            <h2 className="text-2xl md:text-3xl font-medium text-emerald-600/80 dark:text-emerald-400/80 font-arabic tracking-wide">
              صحبة
            </h2>
            <h1 className="font-poppins text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-tight leading-[0.95] text-transparent bg-clip-text bg-gradient-to-b from-foreground to-foreground/60">
              SUHBA
            </h1>
          </div>

          {/* Minimal Description */}
          <div className="max-w-2xl mx-auto space-y-0.5 text-center">
            <p className="font-poppins text-xs sm:text-base md:text-lg font-bold tracking-normal uppercase text-foreground leading-tight">
              STUDENTS&apos; UNION OF SUFFA DARS COORDINATION
            </p>
            <p className="font-poppins text-[13px] sm:text-[17px] md:text-[19px] font-normal tracking-normal text-muted-foreground leading-tight">
              Students&apos; Union For Heritage And Base Of Ahlussufa
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default HeroSection
