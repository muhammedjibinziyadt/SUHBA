'use client';

import { useEffect, useState } from 'react';
import {
    ArrowDown,
    ArrowUp,
    CheckCircle2,
    Eye,
    GripVertical,
    Layout,
    Loader2,
    Plus,
    Save,
    Sparkles,
    Trash2,
    Upload,
} from 'lucide-react';
import { uploadMediaFile } from '@/lib/upload-client';
import { useSiteSettings } from '@/lib/providers/site-settings-provider';
import {
    DEFAULT_ABOUT_CONFIG,
    DEFAULT_HERO_CONFIG,
    DEFAULT_HOME_SECTIONS,
    DEFAULT_STATS_CONFIG,
    normalizeWebsiteCms,
    type AboutConfig,
    type HeroConfig,
    type HomeSectionItem,
    type StatsConfig,
} from '@/lib/website-cms';

export default function HomepageCmsManager({ initialSubTab = 'sections' }: { initialSubTab?: 'sections' | 'hero' | 'about' | 'stats' }) {
    const { refreshSiteSettings } = useSiteSettings();
    const [subTab, setSubTab] = useState<'sections' | 'hero' | 'about' | 'stats'>(initialSubTab);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingKey, setUploadingKey] = useState('');
    const [msg, setMsg] = useState('');
    const [dragIndex, setDragIndex] = useState<number | null>(null);
    const [showPreview, setShowPreview] = useState(false);

    const [sections, setSections] = useState<HomeSectionItem[]>(DEFAULT_HOME_SECTIONS);
    const [hero, setHero] = useState<HeroConfig>(DEFAULT_HERO_CONFIG);
    const [about, setAbout] = useState<AboutConfig>(DEFAULT_ABOUT_CONFIG);
    const [stats, setStats] = useState<StatsConfig>(DEFAULT_STATS_CONFIG);

    useEffect(() => {
        let active = true;
        fetch('/api/magazine-settings', { cache: 'no-store' })
            .then((r) => r.json())
            .then((json) => {
                if (!active || !json?.success || !json.data) return;
                const cms = normalizeWebsiteCms(json.data);
                setSections(cms.homeSectionsConfig);
                setHero(cms.heroConfig);
                setAbout(cms.aboutConfig);
                setStats(cms.statsConfig);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const handleUpload = async (key: string, file: File | undefined, onUrl: (url: string) => void) => {
        if (!file) return;
        setUploadingKey(key);
        try {
            const url = await uploadMediaFile(file, { category: 'general' });
            onUrl(url);
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Upload failed');
        } finally {
            setUploadingKey('');
        }
    };

    const moveSection = (from: number, to: number) => {
        if (to < 0 || to >= sections.length || from === to) return;
        const copy = sections.slice();
        const [moved] = copy.splice(from, 1);
        copy.splice(to, 0, moved);
        setSections(copy.map((s, idx) => ({ ...s, order: idx })));
    };

    const addCustomSection = () => {
        const id = `custom-${Date.now()}`;
        setSections((prev) => [
            ...prev,
            {
                id,
                type: 'custom',
                title: 'New Custom Section',
                subtitle: 'SECTION LABEL',
                description: 'Add your section content here.',
                image: '',
                backgroundImage: '',
                backgroundColor: '',
                buttonText: 'Explore More',
                buttonUrl: '/magazine',
                enabled: true,
                order: prev.length,
            },
        ]);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMsg('');
        try {
            const res = await fetch('/api/magazine-settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    homeSectionsConfig: sections.map((s, idx) => ({ ...s, order: idx })),
                    heroConfig: hero,
                    aboutConfig: about,
                    statsConfig: stats,
                }),
            });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Failed to save homepage configuration');
            await refreshSiteSettings();
            setMsg('Homepage layout, Hero, About & Stats published!');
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
                <span>Loading homepage builder...</span>
            </div>
        );
    }

    return (
        <form onSubmit={handleSave} className="space-y-6 max-w-5xl">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <div className="flex flex-wrap gap-2">
                    {[
                        { id: 'sections', label: 'Sections Order & Custom Blocks' },
                        { id: 'hero', label: 'Hero Section' },
                        { id: 'about', label: 'About Section' },
                        { id: 'stats', label: 'Statistics Strip' },
                    ].map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setSubTab(t.id as typeof subTab)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                                subTab === t.id
                                    ? 'bg-emerald-600 text-white'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setShowPreview((p) => !p)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
                    >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{showPreview ? 'Hide Preview' : 'Preview'}</span>
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
                    >
                        <Save className="w-3.5 h-3.5" />
                        <span>{saving ? 'Publishing...' : 'Publish Homepage'}</span>
                    </button>
                </div>
            </div>

            {msg && (
                <div className="px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{msg}</span>
                </div>
            )}

            {showPreview && (
                <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-5 space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">Live Homepage Section Order Preview</p>
                    <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
                        {sections
                            .filter((s) => s.enabled !== false)
                            .map((s, idx) => (
                                <div key={s.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                                    <span className="text-[10px] text-emerald-400 font-bold">#{idx + 1} • {s.type.toUpperCase()}</span>
                                    <p className="text-xs font-semibold text-white mt-1 truncate">{s.title}</p>
                                    {s.subtitle && <p className="text-[11px] text-slate-400 truncate">{s.subtitle}</p>}
                                </div>
                            ))}
                    </div>
                </div>
            )}

            {subTab === 'sections' && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-base font-semibold text-white flex items-center gap-2">
                                <Layout className="w-4 h-4 text-emerald-500" />
                                <span>Drag &amp; Drop Homepage Sections</span>
                            </h2>
                            <p className="text-xs text-slate-400">Drag rows or use arrows to reorder sections, toggle visibility, or add custom sections.</p>
                        </div>
                        <button
                            type="button"
                            onClick={addCustomSection}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Custom Section</span>
                        </button>
                    </div>

                    <div className="space-y-3">
                        {sections.map((sec, idx) => (
                            <div
                                key={sec.id}
                                draggable
                                onDragStart={() => setDragIndex(idx)}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={() => {
                                    if (dragIndex !== null) moveSection(dragIndex, idx);
                                    setDragIndex(null);
                                }}
                                className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <GripVertical className="w-4 h-4 text-slate-500 cursor-grab" />
                                        <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] uppercase font-bold text-emerald-400">
                                            {sec.type}
                                        </span>
                                        <span className="text-sm font-semibold text-white">{sec.title}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button type="button" onClick={() => moveSection(idx, idx - 1)} className="p-1 text-slate-400 hover:text-white cursor-pointer" title="Move Up">
                                            <ArrowUp className="w-4 h-4" />
                                        </button>
                                        <button type="button" onClick={() => moveSection(idx, idx + 1)} className="p-1 text-slate-400 hover:text-white cursor-pointer" title="Move Down">
                                            <ArrowDown className="w-4 h-4" />
                                        </button>
                                        <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={sec.enabled !== false}
                                                onChange={(e) =>
                                                    setSections((prev) =>
                                                        prev.map((item, i) => (i === idx ? { ...item, enabled: e.target.checked } : item))
                                                    )
                                                }
                                            />
                                            <span>Enabled</span>
                                        </label>
                                        {sec.type === 'custom' && (
                                            <button
                                                type="button"
                                                onClick={() => setSections((prev) => prev.filter((_, i) => i !== idx))}
                                                className="p-1 text-slate-400 hover:text-red-400 cursor-pointer"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {sec.type === 'custom' && (
                                    <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
                                        <input
                                            type="text"
                                            placeholder="Section Heading"
                                            value={sec.title}
                                            onChange={(e) =>
                                                setSections((prev) => prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item)))
                                            }
                                            className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Subtitle / Tag"
                                            value={sec.subtitle}
                                            onChange={(e) =>
                                                setSections((prev) => prev.map((item, i) => (i === idx ? { ...item, subtitle: e.target.value } : item)))
                                            }
                                            className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                        />
                                        <textarea
                                            rows={2}
                                            placeholder="Section Description"
                                            value={sec.description}
                                            onChange={(e) =>
                                                setSections((prev) => prev.map((item, i) => (i === idx ? { ...item, description: e.target.value } : item)))
                                            }
                                            className="sm:col-span-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                        />
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                placeholder="Image URL"
                                                value={sec.image}
                                                onChange={(e) =>
                                                    setSections((prev) => prev.map((item, i) => (i === idx ? { ...item, image: e.target.value } : item)))
                                                }
                                                className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                            />
                                            <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-xs text-white cursor-pointer">
                                                <Upload className="w-3.5 h-3.5" />
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={(e) =>
                                                        handleUpload(`sec-${sec.id}`, e.target.files?.[0], (url) =>
                                                            setSections((prev) =>
                                                                prev.map((item, i) => (i === idx ? { ...item, image: url } : item))
                                                            )
                                                        )
                                                    }
                                                />
                                            </label>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <input
                                                type="text"
                                                placeholder="Button Text"
                                                value={sec.buttonText}
                                                onChange={(e) =>
                                                    setSections((prev) => prev.map((item, i) => (i === idx ? { ...item, buttonText: e.target.value } : item)))
                                                }
                                                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Button Link (/magazine)"
                                                value={sec.buttonUrl}
                                                onChange={(e) =>
                                                    setSections((prev) => prev.map((item, i) => (i === idx ? { ...item, buttonUrl: e.target.value } : item)))
                                                }
                                                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                            />
                                        </div>
                                        <div className="flex gap-2 items-center">
                                            <span className="text-[11px] text-slate-400">Bg Color:</span>
                                            <input
                                                type="color"
                                                value={sec.backgroundColor || '#020617'}
                                                onChange={(e) =>
                                                    setSections((prev) => prev.map((item, i) => (i === idx ? { ...item, backgroundColor: e.target.value } : item)))
                                                }
                                                className="w-8 h-7 rounded bg-slate-900 border border-slate-800 cursor-pointer"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Bg Image URL"
                                                value={sec.backgroundImage}
                                                onChange={(e) =>
                                                    setSections((prev) => prev.map((item, i) => (i === idx ? { ...item, backgroundImage: e.target.value } : item)))
                                                }
                                                className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {subTab === 'hero' && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-semibold text-white flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-emerald-500" />
                            <span>Hero Section Controls</span>
                        </h2>
                        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                            <input type="checkbox" checked={hero.visible} onChange={(e) => setHero({ ...hero, visible: e.target.checked })} />
                            <span>Hero Visible</span>
                        </label>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Arabic Heading</label>
                            <input type="text" value={hero.arabicTitle} onChange={(e) => setHero({ ...hero, arabicTitle: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Main Heading</label>
                            <input type="text" value={hero.mainTitle} onChange={(e) => setHero({ ...hero, mainTitle: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Subtitle</label>
                            <input type="text" value={hero.subtitle} onChange={(e) => setHero({ ...hero, subtitle: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Featured Magazine Badge (Optional)</label>
                            <input type="text" value={hero.featuredMagazineLabel} onChange={(e) => setHero({ ...hero, featuredMagazineLabel: e.target.value })} placeholder="e.g. Latest Edition Out Now" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-xs text-slate-400 mb-1">Description</label>
                            <input type="text" value={hero.description} onChange={(e) => setHero({ ...hero, description: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>

                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Background Image</label>
                            <div className="flex gap-2">
                                <input type="text" value={hero.backgroundImage} onChange={(e) => setHero({ ...hero, backgroundImage: e.target.value })} className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800 text-xs text-white cursor-pointer">
                                    <Upload className="w-3.5 h-3.5" />
                                    <span>{uploadingKey === 'hero-bg' ? '...' : 'Upload'}</span>
                                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload('hero-bg', e.target.files?.[0], (url) => setHero((p) => ({ ...p, backgroundImage: url })))} />
                                </label>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Side/Main Feature Image (Optional)</label>
                            <div className="flex gap-2">
                                <input type="text" value={hero.mainImage} onChange={(e) => setHero({ ...hero, mainImage: e.target.value })} className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800 text-xs text-white cursor-pointer">
                                    <Upload className="w-3.5 h-3.5" />
                                    <span>{uploadingKey === 'hero-main' ? '...' : 'Upload'}</span>
                                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload('hero-main', e.target.files?.[0], (url) => setHero((p) => ({ ...p, mainImage: url })))} />
                                </label>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Text Alignment</label>
                            <select value={hero.textAlignment} onChange={(e) => setHero({ ...hero, textAlignment: e.target.value as HeroConfig['textAlignment'] })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white">
                                <option value="center">Center</option>
                                <option value="left">Left</option>
                                <option value="right">Right</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Image Position</label>
                            <select value={hero.imagePosition} onChange={(e) => setHero({ ...hero, imagePosition: e.target.value as HeroConfig['imagePosition'] })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white">
                                <option value="background">Background Only</option>
                                <option value="right">Right Side Image</option>
                                <option value="left">Left Side Image</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Primary CTA Button Text (Optional)</label>
                            <input type="text" value={hero.primaryCtaText} onChange={(e) => setHero({ ...hero, primaryCtaText: e.target.value })} placeholder="e.g. Read Magazine" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Primary CTA URL</label>
                            <input type="text" value={hero.primaryCtaUrl} onChange={(e) => setHero({ ...hero, primaryCtaUrl: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white" />
                        </div>
                    </div>
                </div>
            )}

            {subTab === 'about' && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-semibold text-white">About Section Content</h2>
                        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                            <input type="checkbox" checked={about.visible} onChange={(e) => setAbout({ ...about, visible: e.target.checked })} />
                            <span>Visible</span>
                        </label>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Heading</label>
                            <input type="text" value={about.title} onChange={(e) => setAbout({ ...about, title: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Highlighted Word</label>
                            <input type="text" value={about.highlight} onChange={(e) => setAbout({ ...about, highlight: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-xs text-slate-400 mb-1">Description</label>
                            <textarea rows={3} value={about.description} onChange={(e) => setAbout({ ...about, description: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Section Image</label>
                            <div className="flex gap-2">
                                <input type="text" value={about.image} onChange={(e) => setAbout({ ...about, image: e.target.value })} className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800 text-xs text-white cursor-pointer">
                                    <Upload className="w-3.5 h-3.5" />
                                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload('about-img', e.target.files?.[0], (url) => setAbout((p) => ({ ...p, image: url })))} />
                                </label>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Button Text</label>
                                <input type="text" value={about.ctaText} onChange={(e) => setAbout({ ...about, ctaText: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Button URL</label>
                                <input type="text" value={about.ctaUrl} onChange={(e) => setAbout({ ...about, ctaUrl: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {subTab === 'stats' && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-semibold text-white">Key Statistics Strip</h2>
                        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                            <input type="checkbox" checked={stats.visible} onChange={(e) => setStats({ ...stats, visible: e.target.checked })} />
                            <span>Visible</span>
                        </label>
                    </div>
                    <div className="space-y-3">
                        {stats.items.map((item, idx) => (
                            <div key={idx} className="grid sm:grid-cols-4 gap-2 bg-slate-950 border border-slate-800 rounded-xl p-3">
                                <input
                                    type="text"
                                    placeholder="Value (e.g. 1000+)"
                                    value={item.value}
                                    onChange={(e) =>
                                        setStats((p) => ({
                                            ...p,
                                            items: p.items.map((s, i) => (i === idx ? { ...s, value: e.target.value } : s)),
                                        }))
                                    }
                                    className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                />
                                <input
                                    type="text"
                                    placeholder="Label"
                                    value={item.label}
                                    onChange={(e) =>
                                        setStats((p) => ({
                                            ...p,
                                            items: p.items.map((s, i) => (i === idx ? { ...s, label: e.target.value } : s)),
                                        }))
                                    }
                                    className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                />
                                <input
                                    type="text"
                                    placeholder="Subtitle"
                                    value={item.desc}
                                    onChange={(e) =>
                                        setStats((p) => ({
                                            ...p,
                                            items: p.items.map((s, i) => (i === idx ? { ...s, desc: e.target.value } : s)),
                                        }))
                                    }
                                    className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                />
                                <select
                                    value={item.icon}
                                    onChange={(e) =>
                                        setStats((p) => ({
                                            ...p,
                                            items: p.items.map((s, i) => (i === idx ? { ...s, icon: e.target.value } : s)),
                                        }))
                                    }
                                    className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                >
                                    <option value="Users">Users</option>
                                    <option value="Calendar">Calendar</option>
                                    <option value="BookOpen">BookOpen</option>
                                    <option value="Award">Award</option>
                                </select>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </form>
    );
}
