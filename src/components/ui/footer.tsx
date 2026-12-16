'use client'

import { ChevronUp, Facebook, Instagram, MessageCircle, Youtube } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { isPortalPath } from '@/lib/portal-routes'

const SOCIAL_LINKS = [
    { name: 'Facebook', icon: Facebook, href: 'https://www.facebook.com/suhba' },
    { name: 'Instagram', icon: Instagram, href: 'https://www.instagram.com/suhba' },
    { name: 'YouTube', icon: Youtube, href: 'https://www.youtube.com/@suhba' },
    { name: 'WhatsApp', icon: MessageCircle, href: 'https://wa.me/919847070200' },
]

export default function Footer() {
    const pathname = usePathname()
    const currentYear = new Date().getFullYear()

    if (isPortalPath(pathname)) return null

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    return (
        <footer className="bg-slate-100/90 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800">
            <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center sm:text-left">
                    © Copyright {currentYear} - SUHBA. എല്ലാ അവകാശങ്ങളും നിക്ഷിപ്തം.
                </p>

                <div className="flex items-center gap-2.5">
                    {SOCIAL_LINKS.map((social) => (
                        <a
                            key={social.name}
                            href={social.href}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={social.name}
                            className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 flex items-center justify-center transition-colors"
                        >
                            <social.icon className="w-4 h-4" />
                        </a>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={scrollToTop}
                    aria-label="Scroll to top"
                    className="w-9 h-9 rounded-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-emerald-600 dark:text-emerald-500 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 flex items-center justify-center transition-colors cursor-pointer"
                >
                    <ChevronUp className="w-4 h-4" />
                </button>
            </div>
        </footer>
    )
}
