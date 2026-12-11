'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Facebook, Instagram, Youtube, Mail, Phone, MapPin, MessageCircle, Heart } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { isPortalPath } from '@/lib/portal-routes'

export default function Footer() {
    const pathname = usePathname();
    const currentYear = new Date().getFullYear();

    if (isPortalPath(pathname)) return null;

    return (
        <footer className="bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 pt-16 pb-8">
            <div className="container mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 mb-16">
                    {/* Brand Section */}
                    <div className="lg:col-span-4 space-y-6">
                        <Link href="/" className="inline-block group">
                            <div className="flex items-center gap-4">
                                <div className="relative w-14 h-14 bg-white rounded-xl shadow-sm p-1.5">
                                    <Image
                                        src="/logo.png"
                                        alt="SUHBA Logo"
                                        width={56}
                                        height={56}
                                        className="object-contain w-full h-full"
                                    />
                                </div>
                                <div>
                                    <h3 className="font-poppins text-xl font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">SUHBA</h3>
                                    <p className="text-xs font-semibold tracking-wider text-slate-500">വിദ്യാർത്ഥി കൂട്ടായ്മ</p>
                                </div>
                            </div>
                        </Link>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm max-w-sm">
                            1985 മുതൽ ജാമിഅ നൂരിയ്യ അറബിയ്യ പട്ടിക്കാടിൽ ഇസ്‌ലാമിക വിദ്യാഭ്യാസത്തിലൂടെയും സാംസ്കാരിക പാരമ്പര്യത്തിലൂടെയും സാമൂഹിക സേവനത്തിലൂടെയും വിദ്യാർത്ഥികളെ ശാക്തീകരിക്കുന്നു.
                        </p>
                        <div className="flex gap-3">
                            {[
                                { icon: Facebook, href: "https://www.facebook.com/noorululama" },
                                { icon: Instagram, href: "https://www.instagram.com/noorululama" },
                                { icon: Youtube, href: "https://www.youtube.com/noorululama" },
                                { icon: MessageCircle, href: "https://wa.me/919847070200" },
                            ].map((social, idx) => (
                                <a
                                    key={idx}
                                    href={social.href}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-900 text-slate-600 dark:text-slate-400 flex items-center justify-center transition-all hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600"
                                >
                                    <social.icon className="w-5 h-5" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Navigation Links */}
                    <div className="lg:col-span-4 grid grid-cols-2 gap-8">
                        <div>
                            <h4 className="font-bold text-slate-900 dark:text-white mb-6">നാവിഗേഷൻ</h4>
                            <ul className="space-y-3">
                                {[
                                    { label: "ഹോം", href: "/" },
                                    { label: "കോർ കമ്മിറ്റി", href: "/core" },
                                    { label: "ദർസ്", href: "/dars" },
                                    { label: "ബന്ധപ്പെടുക", href: "/contact" }
                                ].map((item, i) => (
                                    <li key={i}>
                                        <Link href={item.href} className="text-sm text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-500 transition-colors">
                                            {item.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-900 dark:text-white mb-6">വിവരങ്ങൾ</h4>
                            <ul className="space-y-3">
                                {[
                                    { label: "ഡിജിറ്റൽ മാഗസിൻ", href: "/magazine" },
                                    { label: "പ്രീ-ബുക്കിംഗ്", href: "/prebook" },
                                    { label: "പോർട്ടൽ ലോഗിൻ", href: "/portal/login" },
                                    { label: "ബന്ധപ്പെടുക", href: "/contact" }
                                ].map((item, i) => (
                                    <li key={i}>
                                        <Link href={item.href} className="text-sm text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-500 transition-colors">
                                            {item.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Contact Info */}
                    <div className="lg:col-span-4 space-y-6">
                        <h4 className="font-bold text-slate-900 dark:text-white">ബന്ധപ്പെടുക</h4>
                        <div className="space-y-4">
                            <div className="flex items-start gap-4">
                                <div className="p-2.5 bg-emerald-50 dark:bg-slate-900 rounded-lg text-emerald-600">
                                    <MapPin className="w-5 h-5" />
                                </div>
                                <div className="text-sm">
                                    <p className="text-slate-900 dark:text-white font-medium">ജാമിഅ നൂരിയ്യ അറബിയ്യ</p>
                                    <p className="text-slate-500 dark:text-slate-400 mt-1">ഫൈസാബാദ്, പട്ടിക്കാട് പി.ഒ.<br />മലപ്പുറം, കേരളം 679325</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="p-2.5 bg-emerald-50 dark:bg-slate-900 rounded-lg text-emerald-600">
                                    <Mail className="w-5 h-5" />
                                </div>
                                <a href="mailto:jamianooriya@gmail.com" className="text-sm text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-500 transition-colors">
                                    jamianooriya@gmail.com
                                </a>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="p-2.5 bg-emerald-50 dark:bg-slate-900 rounded-lg text-emerald-600">
                                    <Phone className="w-5 h-5" />
                                </div>
                                <div className="text-sm text-slate-600 dark:text-slate-400">
                                    +91 98470 70200
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-slate-500 dark:text-slate-500">
                        © {currentYear} SUHBA. എല്ലാ അവകാശങ്ങളും നിക്ഷിപ്തം.
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-500 flex items-center gap-1.5">
                        സ്നേഹത്തോടെ നിർമ്മിച്ചത് <Heart className="w-4 h-4 text-rose-500 fill-rose-500" /> <span className="font-medium text-slate-900 dark:text-slate-300">മീഡിയ വിംഗ്</span>
                    </p>
                </div>
            </div>
        </footer>
    );
}
