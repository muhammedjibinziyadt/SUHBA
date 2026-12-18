'use client';

import { useEffect, useState } from 'react';
import {
    CheckCircle2,
    Globe,
    Image as ImageIcon,
    Loader2,
    Lock,
    Mail,
    Palette,
    Plus,
    Search,
    Settings,
    Share2,
    ShieldCheck,
    Trash2,
    Upload,
} from 'lucide-react';
import { uploadMediaFile } from '@/lib/upload-client';
import {
    DEFAULT_CONTACT_EMAIL,
    DEFAULT_CONTACT_PHONES,
    DEFAULT_ORG_ADDRESS,
    DEFAULT_SOCIAL_LINKS,
    normalizeSiteSocialContact,
    type SocialLinkItem,
} from '@/lib/site-settings';
import { useSiteSettings } from '@/lib/providers/site-settings-provider';
import { CopyableEmailBadge, SocialLinksRow } from '@/components/SocialLinksRow';
import AnnouncementManager from '@/components/admin/AnnouncementManager';
import BannerManager from '@/components/admin/BannerManager';
import CoreMemberManager from '@/components/admin/CoreMemberManager';
import SubmissionsManager from '@/components/admin/SubmissionsManager';
import MagazineSettingsManager from './MagazineSettingsManager';

export type MainAdminSettingsMode =
    | 'branding'
    | 'logos'
    | 'seo'
    | 'social'
    | 'contact'
    | 'general'
    | 'roles'
    | 'security';

interface MainSettingsForm {
    websiteName: string;
    websiteTagline: string;
    magazineName: string;
    organizationName: string;
    primaryColor: string;
    headingFont: string;
    bodyFont: string;
    footerText: string;
    websiteLogo: string;
    magazineLogo: string;
    faviconUrl: string;
    siteTitle: string;
    siteDescription: string;
    homepageSeoTitle: string;
    homepageSeoDescription: string;
    seoKeywordsText: string;
    ogImage: string;
    canonicalUrl: string;
    robotsIndex: boolean;
    robotsFollow: boolean;
    sitemapEnabled: boolean;
    darsDirectoryVisible: boolean;
    contactEmail: string;
    contactPhonesText: string;
    organizationAddressText: string;
    socialLinks: SocialLinkItem[];
    sessionTimeoutHours: number;
    loginRateLimitMax: number;
}

export default function MainAdminSettingsSections({ mode }: { mode: MainAdminSettingsMode }) {
    const { refreshSiteSettings } = useSiteSettings();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingKey, setUploadingKey] = useState('');
    const [msg, setMsg] = useState('');
    const [generalSubTab, setGeneralSubTab] = useState<'magazine' | 'announcements' | 'banners' | 'core' | 'submissions'>('magazine');

    const [form, setForm] = useState<MainSettingsForm>({
        websiteName: 'SUHBA',
        websiteTagline: "Students' Union of Suffa Dars Coordination",
        magazineName: 'SUHBA Digital Magazine',
        organizationName: "SUHBA — Students' Union of Suffa Dars Coordination",
        primaryColor: '#059669',
        headingFont: 'Poppins / MLU-Renuka',
        bodyFont: 'Outfit / MLU-Renuka',
        footerText: '© Copyright 2026 - SUHBA. എല്ലാ അവകാശങ്ങളും നിക്ഷിപ്തം.',
        websiteLogo: '/logo.png',
        magazineLogo: '/logo.png',
        faviconUrl: '/favicon.ico',
        siteTitle: '',
        siteDescription: '',
        homepageSeoTitle: '',
        homepageSeoDescription: '',
        seoKeywordsText: '',
        ogImage: '/opengraph-image',
        canonicalUrl: 'https://suhba.in',
        robotsIndex: true,
        robotsFollow: true,
        sitemapEnabled: true,
        darsDirectoryVisible: true,
        contactEmail: DEFAULT_CONTACT_EMAIL,
        contactPhonesText: DEFAULT_CONTACT_PHONES.join('\n'),
        organizationAddressText: DEFAULT_ORG_ADDRESS.join('\n'),
        socialLinks: DEFAULT_SOCIAL_LINKS,
        sessionTimeoutHours: 12,
        loginRateLimitMax: 10,
    });

    useEffect(() => {
        let active = true;
        fetch('/api/magazine-settings', { cache: 'no-store' })
            .then((r) => r.json())
            .then((json) => {
                if (!active || !json?.success || !json.data) return;
                const d = json.data;
                const sc = normalizeSiteSocialContact(d);
                setForm({
                    websiteName: d.websiteName || 'SUHBA',
                    websiteTagline: d.websiteTagline || "Students' Union of Suffa Dars Coordination",
                    magazineName: d.magazineName || '',
                    organizationName: d.organizationName || '',
                    primaryColor: d.primaryColor || '#059669',
                    headingFont: d.headingFont || 'Poppins / MLU-Renuka',
                    bodyFont: d.bodyFont || 'Outfit / MLU-Renuka',
                    footerText: d.footerText || '',
                    websiteLogo: d.websiteLogo || '/logo.png',
                    magazineLogo: d.magazineLogo || '/logo.png',
                    faviconUrl: d.faviconUrl || '/favicon.ico',
                    siteTitle: d.siteTitle || '',
                    siteDescription: d.siteDescription || '',
                    homepageSeoTitle: d.homepageSeoTitle || d.siteTitle || '',
                    homepageSeoDescription: d.homepageSeoDescription || d.siteDescription || '',
                    seoKeywordsText: Array.isArray(d.seoKeywords) ? d.seoKeywords.join(', ') : '',
                    ogImage: d.ogImage || '/opengraph-image',
                    canonicalUrl: d.canonicalUrl || 'https://suhba.in',
                    robotsIndex: d.robotsIndex !== false,
                    robotsFollow: d.robotsFollow !== false,
                    sitemapEnabled: d.sitemapEnabled !== false,
                    darsDirectoryVisible: d.darsDirectoryVisible !== false,
                    contactEmail: sc.contactEmail,
                    contactPhonesText: sc.contactPhones.join('\n'),
                    organizationAddressText: sc.organizationAddress.join('\n'),
                    socialLinks: sc.socialLinks,
                    sessionTimeoutHours: Number(d.sessionTimeoutHours) || 12,
                    loginRateLimitMax: Number(d.loginRateLimitMax) || 10,
                });
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const handleUpload = async (field: 'websiteLogo' | 'magazineLogo' | 'faviconUrl' | 'ogImage', file?: File) => {
        if (!file) return;
        setUploadingKey(field);
        try {
            const url = await uploadMediaFile(file, { category: field === 'ogImage' ? 'general' : 'logo' });
            setForm((prev) => ({ ...prev, [field]: url }));
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Upload failed');
        } finally {
            setUploadingKey('');
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMsg('');
        try {
            const payload = {
                websiteName: form.websiteName,
                websiteTagline: form.websiteTagline,
                magazineName: form.magazineName,
                organizationName: form.organizationName,
                primaryColor: form.primaryColor,
                headingFont: form.headingFont,
                bodyFont: form.bodyFont,
                footerText: form.footerText,
                websiteLogo: form.websiteLogo,
                magazineLogo: form.magazineLogo,
                faviconUrl: form.faviconUrl,
                siteTitle: form.siteTitle,
                siteDescription: form.siteDescription,
                homepageSeoTitle: form.homepageSeoTitle,
                homepageSeoDescription: form.homepageSeoDescription,
                seoKeywords: form.seoKeywordsText.split(',').map((s) => s.trim()).filter(Boolean),
                ogImage: form.ogImage,
                canonicalUrl: form.canonicalUrl,
                robotsIndex: form.robotsIndex,
                robotsFollow: form.robotsFollow,
                sitemapEnabled: form.sitemapEnabled,
                darsDirectoryVisible: form.darsDirectoryVisible,
                contactEmail: form.contactEmail,
                contactPhones: form.contactPhonesText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
                organizationAddress: form.organizationAddressText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
                socialLinks: form.socialLinks,
                sessionTimeoutHours: form.sessionTimeoutHours,
                loginRateLimitMax: form.loginRateLimitMax,
            };
            const res = await fetch('/api/magazine-settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Failed to save settings');
            await refreshSiteSettings();
            setMsg('Main Admin settings saved and synchronized.');
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Save failed');
        } finally {
            setSaving(false);
        }
    };

    if (mode === 'general') {
        return (
            <div className="space-y-6">
                <div className="flex flex-wrap gap-2 bg-slate-900 border border-slate-800 p-1.5 rounded-xl w-fit">
                    {[
                        { id: 'magazine', label: 'General & Homepage Settings' },
                        { id: 'announcements', label: 'Announcements' },
                        { id: 'banners', label: 'Banners' },
                        { id: 'core', label: 'Core Committee' },
                        { id: 'submissions', label: 'Pre-books & Contact' },
                    ].map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setGeneralSubTab(t.id as typeof generalSubTab)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                                generalSubTab === t.id
                                    ? 'bg-emerald-600 text-white'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
                {generalSubTab === 'magazine' && <MagazineSettingsManager />}
                {generalSubTab === 'announcements' && <AnnouncementManager />}
                {generalSubTab === 'banners' && <BannerManager />}
                {generalSubTab === 'core' && <CoreMemberManager />}
                {generalSubTab === 'submissions' && <SubmissionsManager />}
            </div>
        );
    }

    if (mode === 'roles') {
        const matrix = [
            { role: 'SUPER_ADMIN (admin)', scope: 'Full control: 41 Dars, Branding, Logo, SEO, Social, Contact, Users, Security, Magazine CMS' },
            { role: 'CHIEF_EDITOR (chief_editor)', scope: 'Editorial: Editions, Articles, Categories, Authors, Media, Publishing Calendar, Publish authorization' },
            { role: 'EDITOR (editor)', scope: 'Editorial: Create & edit Articles, Editions, Categories, Authors, Media (No publish or system settings)' },
            { role: 'CONTENT_MANAGER (content_manager)', scope: 'Content: Assigned Articles, Categories, Authors (No security or global settings)' },
            { role: 'MEDIA_MANAGER (media_manager)', scope: 'Media: Images, PDFs & Media Library assets only (No admin configuration)' },
        ];
        return (
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-5 max-w-4xl">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-500" />
                    <span>Roles &amp; Server-Side Permissions Matrix</span>
                </h2>
                <p className="text-xs text-slate-400">
                    All permissions are enforced server-side in API routes, Server Components, and MongoDB mutations. Main Admin modules are strictly locked to Super Admin.
                </p>
                <div className="space-y-3">
                    {matrix.map((row) => (
                        <div key={row.role} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <span className="text-xs font-bold text-emerald-400">{row.role}</span>
                            <span className="text-xs text-slate-300">{row.scope}</span>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="py-12 text-center text-slate-500 flex justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Loading settings...</span>
            </div>
        );
    }

    return (
        <form onSubmit={handleSave} className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-6 max-w-4xl">
            {msg && (
                <div className="px-4 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{msg}</span>
                </div>
            )}

            {mode === 'branding' && (
                <>
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Palette className="w-5 h-5 text-emerald-500" />
                        <span>Website Branding &amp; Typography</span>
                    </h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Website Name</label>
                            <input type="text" value={form.websiteName} onChange={(e) => setForm({ ...form, websiteName: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Website Identity / Tagline</label>
                            <input type="text" value={form.websiteTagline} onChange={(e) => setForm({ ...form, websiteTagline: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Primary Brand Color</label>
                            <div className="flex gap-2">
                                <input type="color" value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} className="w-11 h-9 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer" />
                                <input type="text" value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Organization Name</label>
                            <input type="text" value={form.organizationName} onChange={(e) => setForm({ ...form, organizationName: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Heading Typography</label>
                            <input type="text" value={form.headingFont} onChange={(e) => setForm({ ...form, headingFont: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Body Typography</label>
                            <input type="text" value={form.bodyFont} onChange={(e) => setForm({ ...form, bodyFont: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs text-slate-400 mb-1">Footer Branding Text</label>
                        <input type="text" value={form.footerText} onChange={(e) => setForm({ ...form, footerText: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                    </div>
                </>
            )}

            {mode === 'logos' && (
                <>
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <ImageIcon className="w-5 h-5 text-emerald-500" />
                        <span>Logo &amp; Favicon Management</span>
                    </h2>
                    <div className="grid sm:grid-cols-3 gap-4">
                        {([
                            { key: 'websiteLogo', label: 'Website Logo' },
                            { key: 'magazineLogo', label: 'Magazine Logo' },
                            { key: 'faviconUrl', label: 'Favicon' },
                        ] as const).map((item) => (
                            <div key={item.key} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                                <p className="text-xs font-semibold text-white">{item.label}</p>
                                <div className="w-16 h-16 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center overflow-hidden p-2">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={form[item.key] || '/logo.png'} alt={item.label} className="max-w-full max-h-full object-contain" />
                                </div>
                                <input
                                    type="text"
                                    value={form[item.key]}
                                    onChange={(e) => setForm({ ...form, [item.key]: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                />
                                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white cursor-pointer">
                                    <Upload className="w-3.5 h-3.5" />
                                    <span>{uploadingKey === item.key ? 'Uploading...' : 'Upload File'}</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => handleUpload(item.key, e.target.files?.[0])}
                                    />
                                </label>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {mode === 'seo' && (
                <>
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Search className="w-5 h-5 text-emerald-500" />
                        <span>Global SEO, Sitemap &amp; Indexing</span>
                    </h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Global SEO Title</label>
                            <input type="text" value={form.siteTitle} onChange={(e) => setForm({ ...form, siteTitle: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Canonical URL Default</label>
                            <input type="url" value={form.canonicalUrl} onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-xs text-slate-400 mb-1">Global SEO Description</label>
                            <textarea rows={2} value={form.siteDescription} onChange={(e) => setForm({ ...form, siteDescription: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Homepage SEO Title</label>
                            <input type="text" value={form.homepageSeoTitle} onChange={(e) => setForm({ ...form, homepageSeoTitle: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Default Open Graph Image</label>
                            <input type="text" value={form.ogImage} onChange={(e) => setForm({ ...form, ogImage: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-xs text-slate-400 mb-1">Homepage SEO Description</label>
                            <textarea rows={2} value={form.homepageSeoDescription} onChange={(e) => setForm({ ...form, homepageSeoDescription: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-xs text-slate-400 mb-1">SEO Keywords (comma-separated)</label>
                            <input type="text" value={form.seoKeywordsText} onChange={(e) => setForm({ ...form, seoKeywordsText: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-6 pt-2">
                        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                            <input type="checkbox" checked={form.robotsIndex} onChange={(e) => setForm({ ...form, robotsIndex: e.target.checked })} />
                            <span>Robots: Allow Indexing (index)</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                            <input type="checkbox" checked={form.robotsFollow} onChange={(e) => setForm({ ...form, robotsFollow: e.target.checked })} />
                            <span>Robots: Follow Links (follow)</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                            <input type="checkbox" checked={form.sitemapEnabled} onChange={(e) => setForm({ ...form, sitemapEnabled: e.target.checked })} />
                            <span>Enable XML Sitemap</span>
                        </label>
                    </div>
                </>
            )}

            {mode === 'social' && (
                <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                            <Share2 className="w-5 h-5 text-emerald-500" />
                            <span>Social Media Management</span>
                        </h2>
                        <button
                            type="button"
                            onClick={() =>
                                setForm((prev) => ({
                                    ...prev,
                                    socialLinks: [...prev.socialLinks, { platform: 'whatsapp', label: 'WhatsApp', url: '', enabled: true }],
                                }))
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white cursor-pointer"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Platform</span>
                        </button>
                    </div>
                    <div className="space-y-2.5">
                        {form.socialLinks.map((social, idx) => (
                            <div key={`${social.platform}-${idx}`} className="grid sm:grid-cols-12 gap-2.5 items-center bg-slate-950 border border-slate-800 rounded-xl p-3">
                                <select
                                    value={social.platform}
                                    onChange={(e) => {
                                        const next = e.target.value;
                                        setForm((prev) => ({
                                            ...prev,
                                            socialLinks: prev.socialLinks.map((s, i) =>
                                                i === idx ? { ...s, platform: next, label: s.label || next } : s
                                            ),
                                        }));
                                    }}
                                    className="sm:col-span-2 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                                >
                                    <option value="instagram">Instagram</option>
                                    <option value="youtube">YouTube</option>
                                    <option value="facebook">Facebook</option>
                                    <option value="whatsapp">WhatsApp</option>
                                    <option value="telegram">Telegram</option>
                                    <option value="website">Website</option>
                                    <option value="other">Other</option>
                                </select>
                                <input
                                    type="text"
                                    value={social.label}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            socialLinks: prev.socialLinks.map((s, i) => (i === idx ? { ...s, label: e.target.value } : s)),
                                        }))
                                    }
                                    className="sm:col-span-3 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                />
                                <input
                                    type="url"
                                    placeholder="https://... (empty = placeholder)"
                                    value={social.url}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            socialLinks: prev.socialLinks.map((s, i) => (i === idx ? { ...s, url: e.target.value } : s)),
                                        }))
                                    }
                                    className="sm:col-span-5 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                />
                                <div className="sm:col-span-2 flex items-center justify-end gap-2">
                                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={social.enabled !== false}
                                            onChange={(e) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    socialLinks: prev.socialLinks.map((s, i) => (i === idx ? { ...s, enabled: e.target.checked } : s)),
                                                }))
                                            }
                                        />
                                        <span>Visible</span>
                                    </label>
                                    {idx >= 3 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    socialLinks: prev.socialLinks.filter((_, i) => i !== idx),
                                                }))
                                            }
                                            className="p-1 text-slate-400 hover:text-red-400 cursor-pointer"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                        <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">Header &amp; Footer Preview</span>
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <SocialLinksRow links={form.socialLinks} variant="footer" />
                            <CopyableEmailBadge email={form.contactEmail} compact />
                        </div>
                    </div>
                </>
            )}

            {mode === 'contact' && (
                <>
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Mail className="w-5 h-5 text-emerald-500" />
                        <span>Contact &amp; Email Settings</span>
                    </h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Official Contact Email</label>
                            <input type="email" required value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className="w-full sm:max-w-md bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Contact Phone Numbers (one per line)</label>
                                <textarea rows={3} value={form.contactPhonesText} onChange={(e) => setForm({ ...form, contactPhonesText: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Organization Address (one line per row)</label>
                                <textarea rows={3} value={form.organizationAddressText} onChange={(e) => setForm({ ...form, organizationAddressText: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                            </div>
                        </div>
                    </div>
                </>
            )}

            {mode === 'security' && (
                <>
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Lock className="w-5 h-5 text-emerald-500" />
                        <span>Security Settings</span>
                    </h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Session Lifetime (Hours)</label>
                            <input type="number" min={1} max={168} value={form.sessionTimeoutHours} onChange={(e) => setForm({ ...form, sessionTimeoutHours: Number(e.target.value) || 12 })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Login Rate Limit (Attempts / 15 min)</label>
                            <input type="number" min={3} max={100} value={form.loginRateLimitMax} onChange={(e) => setForm({ ...form, loginRateLimitMax: Number(e.target.value) || 10 })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                    </div>
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 space-y-1">
                        <p className="font-semibold text-emerald-400 flex items-center gap-1.5">
                            <Globe className="w-3.5 h-3.5" />
                            <span>Active Protections</span>
                        </p>
                        <p>• HTTP-only strict cookies, live MongoDB tokenVersion revocation, and server-side RBAC enforcement.</p>
                        <p>• Main Admin routes and Dars/Settings/User APIs are locked exclusively to Super Admin.</p>
                    </div>
                </>
            )}

            <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer inline-flex items-center gap-2"
            >
                <Settings className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
        </form>
    );
}
