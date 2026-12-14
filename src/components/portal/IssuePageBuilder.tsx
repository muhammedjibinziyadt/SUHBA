'use client';

import { useState } from 'react';
import {
    ArrowDown,
    ArrowUp,
    FilePlus,
    GripVertical,
    Layers,
    Loader2,
    Plus,
    Trash2,
    Upload,
} from 'lucide-react';
import {
    BLOCK_CATALOG,
    type MagazineBlock,
    type MagazineBlockType,
    type MagazineIssuePage,
    type MagazineIssueSection,
} from '@/lib/magazine-blocks';
import { uploadMediaFile } from '@/lib/upload-client';

interface IssuePageBuilderProps {
    sections: MagazineIssueSection[];
    pages: MagazineIssuePage[];
    onSectionsChange: (next: MagazineIssueSection[]) => void;
    onPagesChange: (next: MagazineIssuePage[]) => void;
}

export default function IssuePageBuilder({
    sections,
    pages,
    onSectionsChange,
    onPagesChange,
}: IssuePageBuilderProps) {
    const [selectedPageIdx, setSelectedPageIdx] = useState(0);
    const [newSectionTitle, setNewSectionTitle] = useState('');
    const [dragBlockIndex, setDragBlockIndex] = useState<number | null>(null);
    const [uploadingBlockId, setUploadingBlockId] = useState<string | null>(null);

    const activePage = pages[selectedPageIdx] || null;

    const addSection = () => {
        if (!newSectionTitle.trim()) return;
        const next: MagazineIssueSection = {
            id: `sec-${Date.now().toString(36)}`,
            title: newSectionTitle.trim(),
            description: '',
            articleIds: [],
        };
        onSectionsChange([...sections, next]);
        setNewSectionTitle('');
    };

    const removeSection = (idx: number) => {
        onSectionsChange(sections.filter((_, i) => i !== idx));
    };

    const addPage = () => {
        const nextNum = pages.length + 1;
        const nextPage: MagazineIssuePage = {
            id: `pg-${Date.now().toString(36)}`,
            pageNumber: nextNum,
            title: `Page ${nextNum}`,
            sectionTitle: sections[0]?.title || 'General',
            blocks: [],
        };
        const updated = [...pages, nextPage];
        onPagesChange(updated);
        setSelectedPageIdx(updated.length - 1);
    };

    const movePage = (idx: number, dir: -1 | 1) => {
        const target = idx + dir;
        if (target < 0 || target >= pages.length) return;
        const next = [...pages];
        const tmp = next[idx];
        next[idx] = next[target];
        next[target] = tmp;
        const renumbered = next.map((p, i) => ({ ...p, pageNumber: i + 1 }));
        onPagesChange(renumbered);
        setSelectedPageIdx(target);
    };

    const deletePage = (idx: number) => {
        const filtered = pages
            .filter((_, i) => i !== idx)
            .map((p, i) => ({ ...p, pageNumber: i + 1 }));
        onPagesChange(filtered);
        setSelectedPageIdx(Math.max(0, Math.min(selectedPageIdx, filtered.length - 1)));
    };

    const updateActivePage = (patch: Partial<MagazineIssuePage>) => {
        if (!activePage) return;
        const next = pages.map((p, i) => (i === selectedPageIdx ? { ...p, ...patch } : p));
        onPagesChange(next);
    };

    const addBlock = (type: MagazineBlockType) => {
        if (!activePage) return;
        const block: MagazineBlock = {
            id: `blk-${Date.now().toString(36)}-${activePage.blocks.length}`,
            type,
            content: type === 'section_divider' ? activePage.sectionTitle || 'Section' : '',
            rtl: type === 'arabic_text',
            align: type === 'arabic_text' ? 'right' : 'left',
            items: type === 'references' ? [''] : [],
        };
        updateActivePage({ blocks: [...activePage.blocks, block] });
    };

    const updateBlock = (blockIdx: number, patch: Partial<MagazineBlock>) => {
        if (!activePage) return;
        const nextBlocks = activePage.blocks.map((b, i) =>
            i === blockIdx ? { ...b, ...patch } : b
        );
        updateActivePage({ blocks: nextBlocks });
    };

    const reorderBlock = (fromIdx: number, toIdx: number) => {
        if (!activePage || fromIdx === toIdx || toIdx < 0 || toIdx >= activePage.blocks.length) return;
        const nextBlocks = [...activePage.blocks];
        const [moved] = nextBlocks.splice(fromIdx, 1);
        nextBlocks.splice(toIdx, 0, moved);
        updateActivePage({ blocks: nextBlocks });
    };

    const removeBlock = (blockIdx: number) => {
        if (!activePage) return;
        updateActivePage({ blocks: activePage.blocks.filter((_, i) => i !== blockIdx) });
    };

    const handleBlockImageUpload = async (
        blockIdx: number,
        blockId: string,
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingBlockId(blockId);
        try {
            const url = await uploadMediaFile(file, { category: 'article' });
            updateBlock(blockIdx, { mediaUrl: url });
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Upload failed');
        } finally {
            setUploadingBlockId(null);
        }
    };

    return (
        <div className="space-y-6 bg-slate-950/60 border border-slate-800 rounded-2xl p-5">
            {/* Sections Manager */}
            <div>
                <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
                    <Layers className="w-4 h-4 text-emerald-500" />
                    <span>Issue Sections ({sections.length})</span>
                </h3>
                <div className="flex gap-2 mb-3">
                    <input
                        type="text"
                        value={newSectionTitle}
                        onChange={(e) => setNewSectionTitle(e.target.value)}
                        placeholder="Add section title (e.g. Editorial, Literature, Arabic)"
                        className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                    />
                    <button
                        type="button"
                        onClick={addSection}
                        className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Section</span>
                    </button>
                </div>
                {sections.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                        {sections.map((sec, idx) => (
                            <span
                                key={sec.id}
                                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-200"
                            >
                                <span>{sec.title}</span>
                                <button
                                    type="button"
                                    onClick={() => removeSection(idx)}
                                    className="text-slate-500 hover:text-red-400"
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* Page List + Active Page Block Editor */}
            <div className="grid md:grid-cols-12 gap-4 pt-4 border-t border-slate-800">
                <div className="md:col-span-4 space-y-2">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-slate-300">
                            Structured Pages ({pages.length})
                        </span>
                        <button
                            type="button"
                            onClick={addPage}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium"
                        >
                            <FilePlus className="w-3.5 h-3.5" />
                            <span>Add Page</span>
                        </button>
                    </div>

                    {pages.length === 0 ? (
                        <p className="text-xs text-slate-500 p-4 rounded-xl bg-slate-900 border border-slate-800">
                            No custom pages yet. Click &ldquo;Add Page&rdquo; to design structured spread pages, or linked articles auto-generate pages in the Reader.
                        </p>
                    ) : (
                        <div className="space-y-1.5 max-h-96 overflow-y-auto pr-1">
                            {pages.map((pg, idx) => (
                                <div
                                    key={pg.id}
                                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer ${
                                        idx === selectedPageIdx
                                            ? 'bg-emerald-950/30 border-emerald-500/50 text-white'
                                            : 'bg-slate-900 border-slate-800 text-slate-300'
                                    }`}
                                    onClick={() => setSelectedPageIdx(idx)}
                                >
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold truncate">
                                            P.{pg.pageNumber} — {pg.title || 'Untitled'}
                                        </p>
                                        <p className="text-[10px] text-slate-500">
                                            {pg.blocks.length} blocks
                                        </p>
                                    </div>
                                    <div
                                        className="flex items-center gap-1 shrink-0"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => movePage(idx, -1)}
                                            className="p-1 text-slate-400 hover:text-white"
                                        >
                                            <ArrowUp className="w-3 h-3" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => movePage(idx, 1)}
                                            className="p-1 text-slate-400 hover:text-white"
                                        >
                                            <ArrowDown className="w-3 h-3" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => deletePage(idx)}
                                            className="p-1 text-slate-400 hover:text-red-400"
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="md:col-span-8">
                    {activePage ? (
                        <div className="space-y-4 bg-slate-900 border border-slate-800 rounded-xl p-4">
                            <div className="grid sm:grid-cols-2 gap-3">
                                <input
                                    type="text"
                                    value={activePage.title}
                                    onChange={(e) => updateActivePage({ title: e.target.value })}
                                    placeholder="Page Title"
                                    className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                                />
                                <input
                                    type="text"
                                    value={activePage.sectionTitle || ''}
                                    onChange={(e) => updateActivePage({ sectionTitle: e.target.value })}
                                    placeholder="Section Label"
                                    className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                                />
                            </div>

                            {/* 15 Block Catalog */}
                            <div>
                                <p className="text-[11px] font-medium text-slate-400 mb-2">
                                    Add Content Block (15 Types):
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {BLOCK_CATALOG.map((blk) => (
                                        <button
                                            key={blk.type}
                                            type="button"
                                            onClick={() => addBlock(blk.type)}
                                            className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 hover:border-emerald-500/40 text-[11px] text-slate-300 hover:text-emerald-400"
                                        >
                                            + {blk.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Blocks List with Drag-and-Drop */}
                            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                                {activePage.blocks.map((block, bIdx) => (
                                    <div
                                        key={block.id}
                                        draggable
                                        onDragStart={() => setDragBlockIndex(bIdx)}
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={() => {
                                            if (dragBlockIndex !== null) {
                                                reorderBlock(dragBlockIndex, bIdx);
                                                setDragBlockIndex(null);
                                            }
                                        }}
                                        className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2.5"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 uppercase cursor-grab">
                                                <GripVertical className="w-3.5 h-3.5" />
                                                {block.type.replace(/_/g, ' ')}
                                            </span>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => reorderBlock(bIdx, bIdx - 1)}
                                                    className="p-1 text-slate-400 hover:text-white"
                                                >
                                                    <ArrowUp className="w-3 h-3" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => reorderBlock(bIdx, bIdx + 1)}
                                                    className="p-1 text-slate-400 hover:text-white"
                                                >
                                                    <ArrowDown className="w-3 h-3" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => removeBlock(bIdx)}
                                                    className="p-1 text-slate-400 hover:text-red-400"
                                                >
                                                    <Trash2 className="w-3 h-3" />
                                                </button>
                                            </div>
                                        </div>

                                        {['image', 'full_image', 'image_caption'].includes(block.type) && (
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="url"
                                                    value={block.mediaUrl || ''}
                                                    onChange={(e) => updateBlock(bIdx, { mediaUrl: e.target.value })}
                                                    placeholder="Image URL..."
                                                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                                                />
                                                <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-xs text-white">
                                                    {uploadingBlockId === block.id ? (
                                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                    ) : (
                                                        <Upload className="w-3.5 h-3.5" />
                                                    )}
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={(e) => handleBlockImageUpload(bIdx, block.id, e)}
                                                        className="hidden"
                                                    />
                                                </label>
                                            </div>
                                        )}

                                        <textarea
                                            rows={block.type === 'heading' || block.type === 'subtitle' ? 1 : 3}
                                            dir={block.rtl ? 'rtl' : 'ltr'}
                                            value={block.content}
                                            onChange={(e) => updateBlock(bIdx, { content: e.target.value })}
                                            placeholder={`Enter ${block.type.replace(/_/g, ' ')} content...`}
                                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                                        />

                                        {['two_column', 'three_column'].includes(block.type) && (
                                            <textarea
                                                rows={2}
                                                value={block.secondaryContent || ''}
                                                onChange={(e) =>
                                                    updateBlock(bIdx, { secondaryContent: e.target.value })
                                                }
                                                placeholder="Second column content..."
                                                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                                            />
                                        )}

                                        {block.type === 'three_column' && (
                                            <textarea
                                                rows={2}
                                                value={block.thirdContent || ''}
                                                onChange={(e) =>
                                                    updateBlock(bIdx, { thirdContent: e.target.value })
                                                }
                                                placeholder="Third column content..."
                                                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                                            />
                                        )}

                                        {['pull_quote', 'author_info', 'image', 'full_image', 'image_caption'].includes(
                                            block.type
                                        ) && (
                                            <input
                                                type="text"
                                                value={
                                                    block.type === 'pull_quote' || block.type === 'author_info'
                                                        ? block.attribution || ''
                                                        : block.caption || ''
                                                }
                                                onChange={(e) =>
                                                    updateBlock(
                                                        bIdx,
                                                        block.type === 'pull_quote' || block.type === 'author_info'
                                                            ? { attribution: e.target.value }
                                                            : { caption: e.target.value }
                                                    )
                                                }
                                                placeholder={
                                                    block.type === 'pull_quote'
                                                        ? 'Quote attribution...'
                                                        : block.type === 'author_info'
                                                        ? 'Dars / Designation...'
                                                        : 'Image caption...'
                                                }
                                                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                            />
                                        )}

                                        {block.type === 'references' && (
                                            <textarea
                                                rows={3}
                                                value={(block.items || []).join('\n')}
                                                onChange={(e) =>
                                                    updateBlock(bIdx, {
                                                        items: e.target.value
                                                            .split('\n')
                                                            .map((s) => s.trim())
                                                            .filter(Boolean),
                                                    })
                                                }
                                                placeholder="One reference per line..."
                                                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                                            />
                                        )}

                                        <label className="inline-flex items-center gap-2 text-[11px] text-slate-400 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={Boolean(block.rtl)}
                                                onChange={(e) => updateBlock(bIdx, { rtl: e.target.checked })}
                                            />
                                            <span>Right-to-Left (Arabic RTL)</span>
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-xs text-slate-500">
                            Select or add a page to edit its structured blocks.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
