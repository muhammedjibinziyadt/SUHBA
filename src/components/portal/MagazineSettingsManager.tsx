'use client';

import { useEffect, useState } from 'react';
import { Globe, Loader2, Mail, Plus, Settings, Share2, Trash2, Upload } from 'lucide-react';
import { uploadMediaFile } from '@/lib/upload-client';
import {
    DEFAULT_CONTACT_EMAIL,
    DEFAULT_SOCIAL_LINKS,
    normalizeSiteSocialContact,
    type SocialLinkItem,
} from '@/lib/site-settings';
import { useSiteSettings } from '@/lib/providers/site-settings-provider';
import { CopyableEmailBadge, SocialLinksRow } from '@/components/SocialLinksRow';

interface BoardMember {
    name: string;
    role: string;
    darsName: string;
    photo: string;
    bio: string;
}

interface NavMenuItem {
    label: string;
    href: string;
    isActive: boolean;
}

export default function MagazineSettingsManager() {
    const { refreshSiteSettings } = useSiteSettings();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingLogo, setUploadingLogo] = useState(false);
    const [msg, setMsg] = useState('');

    const [form, setForm] = useState({
        magazineName: '',
        organizationName: '',
        magazineLogo: '/logo.png',
        introduction: '',
        aboutContent: '',
        newsletterEnabled: true,
        siteTitle: '',
        siteDescription: '',
        seoKeywordsText: '',
        ogImage: '/opengraph-image',
        footerText: '',
        contactEmail: DEFAULT_CONTACT_EMAIL,
        socialLinks: DEFAULT_SOCIAL_LINKS as SocialLinkItem[],
        navigationMenus: [] as NavMenuItem[],
        homepageSections: {
            showFeaturedIssue: true,
            showFeaturedArticle: true,
            showEditorsChoice: true,
            showTrending: true,
            showCategories: true,
            showPreviousIssues: true,
            showContributors: true,
            showAnnouncements: true,
        },
        editorialBoardMembers: [] as BoardMember[],
    });

    useEffect(() => {
        let active = true;
        fetch('/api/magazine-settings')
            .then((r) => r.json())
            .then((json) => {
                if (active && json.success && json.data) {
                    const d = json.data;
                    const socialContact = normalizeSiteSocialContact(d);
                    setForm({
                        magazineName: d.magazineName || '',
                        organizationName: d.organizationName || '',
                        magazineLogo: d.magazineLogo || '/logo.png',
                        introduction: d.introduction || '',
                        aboutContent: d.aboutContent || '',
                        newsletterEnabled: d.newsletterEnabled !== false,
                        siteTitle: d.siteTitle || '',
                        siteDescription: d.siteDescription || '',
                        seoKeywordsText: Array.isArray(d.seoKeywords) ? d.seoKeywords.join(', ') : '',
                        ogImage: d.ogImage || '/opengraph-image',
                        footerText: d.footerText || '',
                        contactEmail: socialContact.contactEmail,
                        socialLinks: socialContact.socialLinks,
                        navigationMenus: Array.isArray(d.navigationMenus) ? d.navigationMenus : [],
                        homepageSections: {
                            showFeaturedIssue: d.homepageSections?.showFeaturedIssue !== false,
                            showFeaturedArticle: d.homepageSections?.showFeaturedArticle !== false,
                            showEditorsChoice: d.homepageSections?.showEditorsChoice !== false,
                            showTrending: d.homepageSections?.showTrending !== false,
                            showCategories: d.homepageSections?.showCategories !== false,
                            showPreviousIssues: d.homepageSections?.showPreviousIssues !== false,
                            showContributors: d.homepageSections?.showContributors !== false,
                            showAnnouncements: d.homepageSections?.showAnnouncements !== false,
                        },
                        editorialBoardMembers: Array.isArray(d.editorialBoardMembers)
                            ? d.editorialBoardMembers
                            : [],
                    });
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMsg('');
        try {
            const payload = {
                ...form,
                seoKeywords: form.seoKeywordsText
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
            };
            const res = await fetch('/api/magazine-settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Failed');
            await refreshSiteSettings();
            setMsg('Website, Social Media, Contact & Magazine settings saved and published!');
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Save failed');
        } finally {
            setSaving(false);
        }
    };

    const addMember = () => {
        setForm((prev) => ({
            ...prev,
            editorialBoardMembers: [
                ...prev.editorialBoardMembers,
                { name: '', role: 'Editor', darsName: '', photo: '', bio: '' },
            ],
        }));
    };

    const updateMember = (idx: number, patch: Partial<BoardMember>) => {
        setForm((prev) => ({
            ...prev,
            editorialBoardMembers: prev.editorialBoardMembers.map((m, i) =>
                i === idx ? { ...m, ...patch } : m
            ),
        }));
    };

    const removeMember = (idx: number) => {
        setForm((prev) => ({
            ...prev,
            editorialBoardMembers: prev.editorialBoardMembers.filter((_, i) => i !== idx),
        }));
    };

    const addNavLink = () => {
        setForm((prev) => ({
            ...prev,
            navigationMenus: [...prev.navigationMenus, { label: '', href: '/magazine', isActive: true }],
        }));
    };

    const updateNavLink = (idx: number, patch: Partial<NavMenuItem>) => {
        setForm((prev) => ({
            ...prev,
            navigationMenus: prev.navigationMenus.map((n, i) => (i === idx ? { ...n, ...patch } : n)),
        }));
    };

    const removeNavLink = (idx: number) => {
        setForm((prev) => ({
            ...prev,
            navigationMenus: prev.navigationMenus.filter((_, i) => i !== idx),
        }));
    };

    const addSocialLink = () => {
        setForm((prev) => ({
            ...prev,
            socialLinks: [
                ...prev.socialLinks,
                { platform: 'whatsapp', label: 'WhatsApp', url: '', enabled: true },
            ],
        }));
    };

    const updateSocialLink = (idx: number, patch: Partial<SocialLinkItem>) => {
        setForm((prev) => ({
            ...prev,
            socialLinks: prev.socialLinks.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
        }));
    };

    const removeSocialLink = (idx: number) => {
        setForm((prev) => ({
            ...prev,
            socialLinks: prev.socialLinks.filter((_, i) => i !== idx),
        }));
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingLogo(true);
        try {
            const url = await uploadMediaFile(file, { category: 'logo' });
            setForm((p) => ({ ...p, magazineLogo: url }));
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Upload failed');
        } finally {
            setUploadingLogo(false);
        }
    };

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
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-emerald-500" />
                <span>Magazine Branding, SEO, Homepage & Editorial Board</span>
            </h2>

            {msg && (
                <div className="px-4 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
                    {msg}
                </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs text-slate-500 mb-1">Magazine Name</label>
                    <input
                        type="text"
                        value={form.magazineName}
                        onChange={(e) => setForm({ ...form, magazineName: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white"
                    />
                </div>
                <div>
                    <label className="block text-xs text-slate-500 mb-1">Organization Name</label>
                    <input
                        type="text"
                        value={form.organizationName}
                        onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white"
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs text-slate-500 mb-1">Magazine Logo</label>
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        value={form.magazineLogo}
                        onChange={(e) => setForm({ ...form, magazineLogo: e.target.value })}
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white"
                    />
                    <label className="cursor-pointer px-3 py-2 rounded-lg bg-slate-800 text-xs text-white">
                        {uploadingLogo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                    </label>
                </div>
            </div>

            <div>
                <label className="block text-xs text-slate-500 mb-1">Magazine Homepage Introduction</label>
                <textarea
                    rows={2}
                    value={form.introduction}
                    onChange={(e) => setForm({ ...form, introduction: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white"
                />
            </div>

            <div>
                <label className="block text-xs text-slate-500 mb-1">About Magazine Page Content</label>
                <textarea
                    rows={4}
                    value={form.aboutContent}
                    onChange={(e) => setForm({ ...form, aboutContent: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white"
                />
            </div>

            {/* General Website & SEO Settings */}
            <div className="pt-4 border-t border-slate-800 space-y-4">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Globe className="w-4 h-4 text-emerald-500" />
                    <span>General Website, Footer & SEO Settings</span>
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs text-slate-500 mb-1">Default Site SEO Title</label>
                        <input
                            type="text"
                            value={form.siteTitle}
                            onChange={(e) => setForm({ ...form, siteTitle: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-slate-500 mb-1">Default OG Image URL</label>
                        <input
                            type="text"
                            value={form.ogImage}
                            onChange={(e) => setForm({ ...form, ogImage: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white"
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-xs text-slate-500 mb-1">SEO Meta Description</label>
                    <textarea
                        rows={2}
                        value={form.siteDescription}
                        onChange={(e) => setForm({ ...form, siteDescription: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white"
                    />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs text-slate-500 mb-1">SEO Keywords (comma separated)</label>
                        <input
                            type="text"
                            value={form.seoKeywordsText}
                            onChange={(e) => setForm({ ...form, seoKeywordsText: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-slate-500 mb-1">Footer Copyright Text</label>
                        <input
                            type="text"
                            value={form.footerText}
                            onChange={(e) => setForm({ ...form, footerText: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white"
                        />
                    </div>
                </div>
            </div>

            {/* Homepage Sections Visibility */}
            <div className="pt-4 border-t border-slate-800 space-y-3">
                <h3 className="text-sm font-semibold text-white">Magazine Homepage Sections</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {(
                        [
                            ['showFeaturedIssue', 'Featured Edition'],
                            ['showFeaturedArticle', 'Featured Article'],
                            ['showEditorsChoice', "Editor's Choice"],
                            ['showTrending', 'Trending Articles'],
                            ['showCategories', 'Categories Grid'],
                            ['showPreviousIssues', 'Edition Archive'],
                            ['showContributors', 'Authors & Dars'],
                            ['showAnnouncements', 'Updates'],
                        ] as const
                    ).map(([key, label]) => (
                        <label
                            key={key}
                            className="flex items-center gap-2 text-xs text-slate-300 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 cursor-pointer"
                        >
                            <input
                                type="checkbox"
                                checked={form.homepageSections[key]}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        homepageSections: {
                                            ...prev.homepageSections,
                                            [key]: e.target.checked,
                                        },
                                    }))
                                }
                            />
                            <span>{label}</span>
                        </label>
                    ))}
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer pt-1">
                    <input
                        type="checkbox"
                        checked={form.newsletterEnabled}
                        onChange={(e) => setForm({ ...form, newsletterEnabled: e.target.checked })}
                    />
                    <span>Show Newsletter Subscription Box on Magazine Homepage</span>
                </label>
            </div>

            {/* Social Media & Contact Settings */}
            <div className="pt-4 border-t border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                            <Share2 className="w-4 h-4 text-emerald-400" />
                            <span>Social Media &amp; Contact</span>
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                            Manage official social links, placeholders (leave URL empty for inactive placeholder), and contact email across Header, Footer &amp; Contact page.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={addSocialLink}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white cursor-pointer"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Platform</span>
                    </button>
                </div>

                <div>
                    <label className="block text-xs text-slate-400 mb-1 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Official Contact Email</span>
                    </label>
                    <input
                        type="email"
                        required
                        value={form.contactEmail}
                        onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                        placeholder="Suhba313@gmail.com"
                        className="w-full sm:max-w-md bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white"
                    />
                </div>

                <div className="space-y-2.5">
                    {form.socialLinks.map((social, idx) => (
                        <div
                            key={`${social.platform}-${idx}`}
                            className="grid sm:grid-cols-12 gap-2.5 items-center bg-slate-950 border border-slate-800 rounded-xl p-3"
                        >
                            <select
                                value={social.platform}
                                onChange={(e) => {
                                    const nextPlatform = e.target.value;
                                    const defaultLabel = nextPlatform.charAt(0).toUpperCase() + nextPlatform.slice(1);
                                    updateSocialLink(idx, {
                                        platform: nextPlatform,
                                        label: social.label || defaultLabel,
                                    });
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
                                placeholder="Display Label"
                                value={social.label}
                                onChange={(e) => updateSocialLink(idx, { label: e.target.value })}
                                className="sm:col-span-3 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                            />

                            <input
                                type="url"
                                placeholder="https://... (leave empty for placeholder)"
                                value={social.url}
                                onChange={(e) => updateSocialLink(idx, { url: e.target.value })}
                                className="sm:col-span-5 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                            />

                            <div className="sm:col-span-2 flex items-center justify-end gap-2">
                                <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={social.enabled !== false}
                                        onChange={(e) => updateSocialLink(idx, { enabled: e.target.checked })}
                                    />
                                    <span>Active</span>
                                </label>
                                {idx >= 3 && (
                                    <button
                                        type="button"
                                        onClick={() => removeSocialLink(idx)}
                                        aria-label="Remove platform"
                                        className="p-1 text-slate-400 hover:text-red-400 cursor-pointer"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Live Preview */}
                <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-2.5">
                    <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">
                        Live Preview (Footer &amp; Header Icons)
                    </span>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <SocialLinksRow links={form.socialLinks} variant="footer" />
                        <CopyableEmailBadge email={form.contactEmail || DEFAULT_CONTACT_EMAIL} compact />
                    </div>
                </div>
            </div>

            {/* Custom Magazine Navigation Links */}
            <div className="pt-4 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">Extra Navigation Menu Links</h3>
                    <button
                        type="button"
                        onClick={addNavLink}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-white cursor-pointer"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Link</span>
                    </button>
                </div>
                {form.navigationMenus.map((nav, idx) => (
                    <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center bg-slate-950 border border-slate-800 rounded-xl p-3">
                        <input
                            type="text"
                            placeholder="Menu Label"
                            value={nav.label}
                            onChange={(e) => updateNavLink(idx, { label: e.target.value })}
                            className="sm:col-span-5 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                        />
                        <input
                            type="text"
                            placeholder="/magazine/..."
                            value={nav.href}
                            onChange={(e) => updateNavLink(idx, { href: e.target.value })}
                            className="sm:col-span-5 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                        />
                        <div className="sm:col-span-2 flex items-center justify-end gap-2">
                            <input
                                type="checkbox"
                                checked={nav.isActive !== false}
                                onChange={(e) => updateNavLink(idx, { isActive: e.target.checked })}
                                title="Active"
                            />
                            <button
                                type="button"
                                onClick={() => removeNavLink(idx)}
                                className="p-1.5 text-slate-400 hover:text-red-400 cursor-pointer"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Editorial Board Members */}
            <div className="pt-4 border-t border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">Editorial Board Members</h3>
                    <button
                        type="button"
                        onClick={addMember}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-white cursor-pointer"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Member</span>
                    </button>
                </div>

                {form.editorialBoardMembers.map((m, idx) => (
                    <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5">
                        <div className="grid sm:grid-cols-3 gap-2">
                            <input
                                type="text"
                                placeholder="Name"
                                value={m.name}
                                onChange={(e) => updateMember(idx, { name: e.target.value })}
                                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                            />
                            <input
                                type="text"
                                placeholder="Role (e.g. Chief Editor)"
                                value={m.role}
                                onChange={(e) => updateMember(idx, { role: e.target.value })}
                                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                            />
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Dars Name"
                                    value={m.darsName}
                                    onChange={(e) => updateMember(idx, { darsName: e.target.value })}
                                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                />
                                <button
                                    type="button"
                                    onClick={() => removeMember(idx)}
                                    className="p-1.5 text-slate-400 hover:text-red-400 cursor-pointer"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        <input
                            type="text"
                            placeholder="Short bio (Optional)"
                            value={m.bio}
                            onChange={(e) => updateMember(idx, { bio: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                        />
                    </div>
                ))}
            </div>

            <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
            >
                {saving ? 'Saving...' : 'Save All Settings'}
            </button>
        </form>
    );
}
