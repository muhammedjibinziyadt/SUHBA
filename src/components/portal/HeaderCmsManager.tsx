'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Menu, Plus, Save, Trash2, Upload } from 'lucide-react';
import { uploadMediaFile } from '@/lib/upload-client';
import { useSiteSettings } from '@/lib/providers/site-settings-provider';
import { DEFAULT_HEADER_CONFIG, normalizeWebsiteCms, type HeaderConfig } from '@/lib/website-cms';

export default function HeaderCmsManager() {
    const { refreshSiteSettings } = useSiteSettings();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingLogo, setUploadingLogo] = useState(false);
    const [msg, setMsg] = useState('');

    const [websiteLogo, setWebsiteLogo] = useState('/logo.png');
    const [header, setHeader] = useState<HeaderConfig>(DEFAULT_HEADER_CONFIG);

    useEffect(() => {
        let active = true;
        fetch('/api/magazine-settings', { cache: 'no-store' })
            .then((r) => r.json())
            .then((json) => {
                if (!active || !json?.success || !json.data) return;
                const cms = normalizeWebsiteCms(json.data);
                setHeader(cms.headerConfig);
                setWebsiteLogo(json.data.websiteLogo || '/logo.png');
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const handleLogoUpload = async (file?: File) => {
        if (!file) return;
        setUploadingLogo(true);
        try {
            const url = await uploadMediaFile(file, { category: 'logo' });
            setWebsiteLogo(url);
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Upload failed');
        } finally {
            setUploadingLogo(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMsg('');
        try {
            const res = await fetch('/api/magazine-settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ websiteLogo, headerConfig: header }),
            });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Failed');
            await refreshSiteSettings();
            setMsg('Header, logo size & navigation menus updated!');
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Save failed');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="py-12 text-center text-slate-500 flex justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Loading header settings...</span>
            </div>
        );
    }

    return (
        <form onSubmit={handleSave} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 max-w-4xl">
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Menu className="w-5 h-5 text-emerald-500" />
                    <span>Header &amp; Navigation Management</span>
                </h2>
                <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
                >
                    <Save className="w-3.5 h-3.5" />
                    <span>{saving ? 'Saving...' : 'Save Header'}</span>
                </button>
            </div>

            {msg && (
                <div className="px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{msg}</span>
                </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs text-slate-400 mb-1">Header Logo URL</label>
                    <div className="flex gap-2">
                        <input type="text" value={websiteLogo} onChange={(e) => setWebsiteLogo(e.target.value)} className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                        <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800 text-xs text-white cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{uploadingLogo ? '...' : 'Upload'}</span>
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleLogoUpload(e.target.files?.[0])} />
                        </label>
                    </div>
                </div>
                <div>
                    <label className="block text-xs text-slate-400 mb-1">Header Logo Size</label>
                    <select value={header.logoSize} onChange={(e) => setHeader({ ...header, logoSize: e.target.value as HeaderConfig['logoSize'] })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white">
                        <option value="sm">Small</option>
                        <option value="md">Medium (Default)</option>
                        <option value="lg">Large</option>
                    </select>
                </div>
                <div>
                    <label className="block text-xs text-slate-400 mb-1">CTA Button Text</label>
                    <input type="text" value={header.ctaText} onChange={(e) => setHeader({ ...header, ctaText: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                </div>
                <div>
                    <label className="block text-xs text-slate-400 mb-1">CTA Button Link</label>
                    <input type="text" value={header.ctaUrl} onChange={(e) => setHeader({ ...header, ctaUrl: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input type="checkbox" checked={header.visible} onChange={(e) => setHeader({ ...header, visible: e.target.checked })} />
                    <span>Header Visible</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input type="checkbox" checked={header.showSocialIcons} onChange={(e) => setHeader({ ...header, showSocialIcons: e.target.checked })} />
                    <span>Show Social Icons in Header</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input type="checkbox" checked={header.showAnnouncementBar} onChange={(e) => setHeader({ ...header, showAnnouncementBar: e.target.checked })} />
                    <span>Show Header Announcement Bar</span>
                </label>
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">Navigation Menus &amp; Dropdowns</h3>
                    <button
                        type="button"
                        onClick={() =>
                            setHeader((p) => ({
                                ...p,
                                navItems: [...p.navItems, { label: 'New Link', href: '/pages/new', isActive: true, children: [] }],
                            }))
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white cursor-pointer"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Menu Item</span>
                    </button>
                </div>

                {header.navItems.map((nav, idx) => (
                    <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
                        <div className="grid sm:grid-cols-12 gap-2 items-center">
                            <input
                                type="text"
                                value={nav.label}
                                placeholder="Label"
                                onChange={(e) =>
                                    setHeader((p) => ({
                                        ...p,
                                        navItems: p.navItems.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)),
                                    }))
                                }
                                className="sm:col-span-4 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                            />
                            <input
                                type="text"
                                value={nav.href}
                                placeholder="/path"
                                onChange={(e) =>
                                    setHeader((p) => ({
                                        ...p,
                                        navItems: p.navItems.map((item, i) => (i === idx ? { ...item, href: e.target.value } : item)),
                                    }))
                                }
                                className="sm:col-span-5 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                            />
                            <div className="sm:col-span-3 flex items-center justify-end gap-2">
                                <label className="inline-flex items-center gap-1 text-[11px] text-slate-300 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={nav.isActive !== false}
                                        onChange={(e) =>
                                            setHeader((p) => ({
                                                ...p,
                                                navItems: p.navItems.map((item, i) => (i === idx ? { ...item, isActive: e.target.checked } : item)),
                                            }))
                                        }
                                    />
                                    <span>Active</span>
                                </label>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setHeader((p) => ({
                                            ...p,
                                            navItems: p.navItems.map((item, i) =>
                                                i === idx
                                                    ? { ...item, children: [...(item.children || []), { label: 'Sub-link', href: '/' }] }
                                                    : item
                                            ),
                                        }))
                                    }
                                    className="px-2 py-1 rounded bg-slate-800 text-[10px] text-emerald-400 cursor-pointer"
                                >
                                    +Sub
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setHeader((p) => ({ ...p, navItems: p.navItems.filter((_, i) => i !== idx) }))}
                                    className="p-1 text-slate-400 hover:text-red-400 cursor-pointer"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>

                        {Array.isArray(nav.children) && nav.children.length > 0 && (
                            <div className="pl-4 border-l border-slate-800 space-y-1.5">
                                {nav.children.map((child, cIdx) => (
                                    <div key={cIdx} className="grid sm:grid-cols-11 gap-2 items-center">
                                        <input
                                            type="text"
                                            value={child.label}
                                            placeholder="Dropdown Label"
                                            onChange={(e) =>
                                                setHeader((p) => ({
                                                    ...p,
                                                    navItems: p.navItems.map((item, i) =>
                                                        i === idx
                                                            ? {
                                                                  ...item,
                                                                  children: item.children.map((c, j) => (j === cIdx ? { ...c, label: e.target.value } : c)),
                                                              }
                                                            : item
                                                    ),
                                                }))
                                            }
                                            className="sm:col-span-5 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-[11px] text-white"
                                        />
                                        <input
                                            type="text"
                                            value={child.href}
                                            placeholder="/sub-path"
                                            onChange={(e) =>
                                                setHeader((p) => ({
                                                    ...p,
                                                    navItems: p.navItems.map((item, i) =>
                                                        i === idx
                                                            ? {
                                                                  ...item,
                                                                  children: item.children.map((c, j) => (j === cIdx ? { ...c, href: e.target.value } : c)),
                                                              }
                                                            : item
                                                    ),
                                                }))
                                            }
                                            className="sm:col-span-5 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-[11px] text-white"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setHeader((p) => ({
                                                    ...p,
                                                    navItems: p.navItems.map((item, i) =>
                                                        i === idx
                                                            ? { ...item, children: item.children.filter((_, j) => j !== cIdx) }
                                                            : item
                                                    ),
                                                }))
                                            }
                                            className="sm:col-span-1 p-1 text-slate-400 hover:text-red-400 cursor-pointer"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </form>
    );
}
