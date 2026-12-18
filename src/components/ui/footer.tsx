'use client'

import { ChevronUp } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { isPortalPath } from '@/lib/portal-routes'
import { useSiteSettings } from '@/lib/providers/site-settings-provider'
import { CopyableEmailBadge, SocialLinksRow } from '@/components/SocialLinksRow'

export default function Footer() {
    const pathname = usePathname()
    const { contactEmail, socialLinks, footerText, designConfig } = useSiteSettings()

    if (isPortalPath(pathname) || designConfig.footerVisible === false) return null

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    return (
        <footer className="bg-slate-100/90 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800">
            <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center md:text-left">
                    {footerText || `© Copyright ${new Date().getFullYear()} - SUHBA. എല്ലാ അവകാശങ്ങളും നിക്ഷിപ്തം.`}
                </p>

                <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-5">
                    <SocialLinksRow links={socialLinks} variant="footer" />
                    <CopyableEmailBadge email={contactEmail} compact />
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
