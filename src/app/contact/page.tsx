"use client";

import React, { useState } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Facebook,
  Instagram,
  Youtube,
} from 'lucide-react'

const ContactSection = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatusMessage(null)

    if (!formData.name.trim() || !formData.email.trim() || !formData.subject.trim() || !formData.message.trim()) {
      setStatusMessage({ type: 'error', text: 'ദയവായി ആവശ്യമായ എല്ലാ വിവരങ്ങളും പൂരിപ്പിക്കുക.' })
      return
    }

    setIsSubmitting(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        setStatusMessage({ type: 'error', text: json.error || 'സന്ദേശം അയക്കുന്നത് പരാജയപ്പെട്ടു.' })
        return
      }

      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      })
      setStatusMessage({ type: 'success', text: 'സന്ദേശം വിജയകരമായി അയച്ചു!' })
    } catch {
      setStatusMessage({ type: 'error', text: 'സന്ദേശം അയക്കുന്നത് പരാജയപ്പെട്ടു. ദയവായി വീണ്ടും ശ്രമിക്കുക.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const contactInfo = [
    {
      icon: <MapPin className="w-6 h-6" />,
      title: "സന്ദർശിക്കുക",
      details: [
        "ഫൈസാബാദ്, പട്ടിക്കാട് പി.ഒ.",
        "മലപ്പുറം, കേരളം 679325"
      ]
    },
    {
      icon: <Mail className="w-6 h-6" />,
      title: "ഇമെയിൽ ചെയ്യുക",
      details: ["jamianooriya@gmail.com"]
    },
    {
      icon: <Phone className="w-6 h-6" />,
      title: "വിളിക്കുക",
      details: ["+91 98470 70200", "+91 97473 99584"]
    }
  ]

  const socialLinks = [
    { icon: <Facebook className="w-5 h-5" />, url: "#", label: "Facebook" },
    { icon: <Instagram className="w-5 h-5" />, url: "#", label: "Instagram" },
    { icon: <Youtube className="w-5 h-5" />, url: "#", label: "YouTube" }
  ]

  return (
    <section id="contact-section" className="py-24 sm:py-32 bg-background min-h-screen flex items-center">
      <div className="container mx-auto px-4 sm:px-6">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-emerald-600 dark:text-emerald-400 font-bold tracking-widest text-sm mb-4 block">
            ബന്ധപ്പെടുക
          </span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white mb-6 tracking-wide leading-[1.3]">
            നിങ്ങളുമായി <span className="text-slate-400 dark:text-slate-600">സംവദിക്കാൻ</span>
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 leading-[1.85]">
            ഞങ്ങളുടെ പ്രവർത്തനങ്ങളെക്കുറിച്ച് അറിയാനോ പങ്കാളികളാകാനോ ചോദ്യങ്ങളുണ്ടോ? സഹായിക്കാൻ ഞങ്ങൾ സദാ സന്നദ്ധരാണ്.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-12 lg:gap-24">

          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-12">
            <div className="grid gap-8">
              {contactInfo.map((item, index) => (
                <div key={index} className="flex items-start gap-6">
                  <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{item.title}</h3>
                    {item.details.map((detail, i) => (
                      <p key={i} className="text-slate-600 dark:text-slate-400 leading-relaxed">{detail}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-12 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">സോഷ്യൽ മീഡിയയിൽ പിന്തുടരുക</h3>
              <div className="flex gap-4">
                {socialLinks.map((social, index) => (
                  <a
                    key={index}
                    href={social.url}
                    className="w-12 h-12 rounded-full border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-emerald-600 hover:border-emerald-600 hover:text-white transition-all duration-300"
                    aria-label={social.label}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-3xl p-8 sm:p-12 border border-slate-100 dark:border-slate-800">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-900 dark:text-white">പേര്</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                      placeholder="നിങ്ങളുടെ പേര്"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-900 dark:text-white">ഇമെയിൽ</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                      placeholder="name@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-900 dark:text-white">വിഷയം</label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                    placeholder="ഞങ്ങൾക്ക് എങ്ങനെ സഹായിക്കാം?"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-900 dark:text-white">സന്ദേശം</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows={5}
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none"
                    placeholder="നിങ്ങളുടെ സന്ദേശം ഇവിടെ എഴുതുക..."
                  />
                </div>

                {statusMessage && (
                  <div className={`rounded-xl px-4 py-3 text-sm font-medium ${statusMessage.type === 'success' ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20' : 'bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/20'}`}>
                    {statusMessage.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-slate-900 dark:bg-emerald-600 text-white py-4 px-8 rounded-xl font-bold hover:bg-slate-800 dark:hover:bg-emerald-700 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'അയക്കുന്നു...' : 'സന്ദേശം അയക്കുക'}
                </button>
              </form>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default ContactSection