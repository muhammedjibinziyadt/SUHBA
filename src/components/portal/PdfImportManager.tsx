'use client';

import { useEffect, useState } from 'react';
import {
    AlertTriangle,
    CheckCircle2,
    FileUp,
    History,
    Loader2,
    Plus,
    Trash2,
    Upload,
} from 'lucide-react';
import { uploadMediaFile } from '@/lib/upload-client';

interface IssueOption {
    _id: string;
    title: string;
    month?: string;
    year?: number;
}

interface PreviewEntry {
    title: string;
    category: string;
    authorName: string;
    darsNameRaw: string;
    sourcePdfPage: string;
    content: string;
    needsVerification: boolean;
    verificationNote: string;
}

interface ImportLogItem {
    _id: string;
    fileName: string;
    issueTitle: string;
    totalDetected: number;
    importedCount: number;
    draftCount: number;
    skippedDuplicates: number;
    failedCount: number;
    verificationCount: number;
    createdAt: string;
}

export default function PdfImportManager() {
    const [issues, setIssues] = useState<IssueOption[]>([]);
    const [logs, setLogs] = useState<ImportLogItem[]>([]);
    const [selectedIssueId, setSelectedIssueId] = useState('');
    const [fileName, setFileName] = useState('');
    const [mediaUrl, setMediaUrl] = useState('');
    const [uploading, setUploading] = useState(false);
    const [importing, setImporting] = useState(false);
    const [rawJson, setRawJson] = useState('');
    const [previewItems, setPreviewItems] = useState<PreviewEntry[]>([]);
    const [report, setReport] = useState<ImportLogItem | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        Promise.all([
            fetch('/api/issues?all=true').then((r) => r.json()).catch(() => ({})),
            fetch('/api/articles/bulk-import').then((r) => r.json()).catch(() => ({})),
        ]).then(([issRes, logRes]) => {
            if (!active) return;
            if (issRes?.success && Array.isArray(issRes.data)) {
                setIssues(issRes.data);
                if (issRes.data[0]?._id) setSelectedIssueId(issRes.data[0]._id);
            }
            if (logRes?.success && Array.isArray(logRes.data)) {
                setLogs(logRes.data);
            }
        });
        return () => {
            active = false;
        };
    }, []);

    const handlePdfUpload = async (file?: File) => {
        if (!file) return;
        setUploading(true);
        setError('');
        try {
            const url = await uploadMediaFile(file, { category: 'document' });
            setFileName(file.name);
            setMediaUrl(url);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'PDF upload failed');
        } finally {
            setUploading(false);
        }
    };

    const parseJsonPreview = () => {
        setError('');
        try {
            const parsed = JSON.parse(rawJson);
            if (!Array.isArray(parsed)) throw new Error('JSON must be an array of article objects');
            setPreviewItems(
                parsed.map((item) => ({
                    title: String(item?.title || '').trim(),
                    category: String(item?.category || 'കാലികം').trim(),
                    authorName: String(item?.authorName || 'Not Provided').trim(),
                    darsNameRaw: String(item?.darsNameRaw || '').trim(),
                    sourcePdfPage: String(item?.sourcePdfPage || '').trim(),
                    content: String(item?.content || '').trim(),
                    needsVerification: Boolean(item?.needsVerification),
                    verificationNote: String(item?.verificationNote || '').trim(),
                }))
            );
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Invalid JSON');
        }
    };

    const handleBulkImport = async () => {
        if (previewItems.length === 0) {
            setError('Add or parse at least one article in the preview table before importing.');
            return;
        }
        setImporting(true);
        setError('');
        setReport(null);
        try {
            const res = await fetch('/api/articles/bulk-import', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fileName: fileName || 'bulk-import.pdf',
                    mediaUrl,
                    issueId: selectedIssueId,
                    items: previewItems.map((item) => ({ ...item, status: 'draft' })),
                }),
            });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error(json.error || 'Import failed');
            setReport(json.data);
            setLogs((prev) => [json.data, ...prev]);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Import failed');
        } finally {
            setImporting(false);
        }
    };

    return (
        <div className="space-y-6 max-w-5xl">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
                <div>
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <FileUp className="w-5 h-5 text-emerald-500" />
                        <span>PDF Bulk Import &amp; Verification Queue</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                        Upload source PDF to the Media Library, preview extracted entries, verify categories/authors/Dars names, and safely stage them as drafts (no unverified auto-publishing).
                    </p>
                </div>

                {error && (
                    <div className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {report && (
                    <div className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 space-y-1">
                        <p className="font-semibold flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Import Completed: {report.fileName}</span>
                        </p>
                        <p>
                            Detected: {report.totalDetected} • Imported (Drafts): {report.importedCount} • Skipped Duplicates: {report.skippedDuplicates} • Needs Verification: {report.verificationCount} • Failed: {report.failedCount}
                        </p>
                    </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs text-slate-400 mb-1">Target Monthly Edition</label>
                        <select
                            value={selectedIssueId}
                            onChange={(e) => setSelectedIssueId(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                        >
                            {issues.map((iss) => (
                                <option key={iss._id} value={iss._id}>
                                    {iss.title} ({iss.month || ''} {iss.year || ''})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs text-slate-400 mb-1">Source PDF File (Media Library)</label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={fileName}
                                onChange={(e) => setFileName(e.target.value)}
                                placeholder="21-12-26.pdf"
                                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                            />
                            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-white cursor-pointer">
                                <Upload className="w-3.5 h-3.5" />
                                <span>{uploading ? '...' : 'Upload PDF'}</span>
                                <input
                                    type="file"
                                    accept="application/pdf"
                                    className="hidden"
                                    onChange={(e) => void handlePdfUpload(e.target.files?.[0])}
                                />
                            </label>
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="text-xs text-slate-400">Extracted Articles JSON (for Staging Preview)</label>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() =>
                                    setPreviewItems((prev) => [
                                        ...prev,
                                        {
                                            title: '',
                                            category: 'കാലികം',
                                            authorName: 'Not Provided',
                                            darsNameRaw: '',
                                            sourcePdfPage: '',
                                            content: '',
                                            needsVerification: true,
                                            verificationNote: '',
                                        },
                                    ])
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-white cursor-pointer"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add Row</span>
                            </button>
                            <button
                                type="button"
                                onClick={parseJsonPreview}
                                className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-emerald-400 cursor-pointer"
                            >
                                Load JSON Preview
                            </button>
                        </div>
                    </div>
                    <textarea
                        rows={3}
                        value={rawJson}
                        onChange={(e) => setRawJson(e.target.value)}
                        placeholder='[{"title":"...","category":"കാലികം","authorName":"...","darsNameRaw":"...","sourcePdfPage":"1-2","content":"..."}]'
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                    />
                </div>

                {previewItems.length > 0 && (
                    <div className="space-y-3 pt-2 border-t border-slate-800">
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold text-white">Extraction Preview ({previewItems.length} entries)</p>
                            <button
                                type="button"
                                disabled={importing}
                                onClick={() => void handleBulkImport()}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
                            >
                                {importing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                                <span>{importing ? 'Importing Drafts...' : 'Import as Verified Drafts'}</span>
                            </button>
                        </div>
                        <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                            {previewItems.map((item, idx) => (
                                <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
                                    <div className="grid sm:grid-cols-12 gap-2">
                                        <input
                                            type="text"
                                            value={item.title}
                                            placeholder="Title"
                                            onChange={(e) =>
                                                setPreviewItems((p) => p.map((r, i) => (i === idx ? { ...r, title: e.target.value } : r)))
                                            }
                                            className="sm:col-span-4 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-white"
                                        />
                                        <input
                                            type="text"
                                            value={item.category}
                                            placeholder="Category"
                                            onChange={(e) =>
                                                setPreviewItems((p) => p.map((r, i) => (i === idx ? { ...r, category: e.target.value } : r)))
                                            }
                                            className="sm:col-span-2 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-white"
                                        />
                                        <input
                                            type="text"
                                            value={item.authorName}
                                            placeholder="Author"
                                            onChange={(e) =>
                                                setPreviewItems((p) => p.map((r, i) => (i === idx ? { ...r, authorName: e.target.value } : r)))
                                            }
                                            className="sm:col-span-2 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-white"
                                        />
                                        <input
                                            type="text"
                                            value={item.darsNameRaw}
                                            placeholder="Dars"
                                            onChange={(e) =>
                                                setPreviewItems((p) => p.map((r, i) => (i === idx ? { ...r, darsNameRaw: e.target.value } : r)))
                                            }
                                            className="sm:col-span-2 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-white"
                                        />
                                        <input
                                            type="text"
                                            value={item.sourcePdfPage}
                                            placeholder="Page"
                                            onChange={(e) =>
                                                setPreviewItems((p) => p.map((r, i) => (i === idx ? { ...r, sourcePdfPage: e.target.value } : r)))
                                            }
                                            className="sm:col-span-1 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-xs text-white"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setPreviewItems((p) => p.filter((_, i) => i !== idx))}
                                            className="sm:col-span-1 flex items-center justify-center text-slate-400 hover:text-red-400 cursor-pointer"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                    <textarea
                                        rows={2}
                                        value={item.content}
                                        placeholder="Article body text..."
                                        onChange={(e) =>
                                            setPreviewItems((p) => p.map((r, i) => (i === idx ? { ...r, content: e.target.value } : r)))
                                        }
                                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-white"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <History className="w-4 h-4 text-emerald-500" />
                    <span>PDF Import Logs</span>
                </h3>
                {logs.length === 0 ? (
                    <p className="text-xs text-slate-400">No import logs yet.</p>
                ) : (
                    <div className="space-y-2">
                        {logs.map((log) => (
                            <div key={log._id} className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                                <div>
                                    <p className="font-semibold text-white">{log.fileName} — {log.issueTitle || 'No Edition'}</p>
                                    <p className="text-slate-400 text-[11px]">
                                        Detected {log.totalDetected} • Imported {log.importedCount} • Drafts {log.draftCount} • Flagged {log.verificationCount} • Skipped {log.skippedDuplicates} • Failed {log.failedCount}
                                    </p>
                                </div>
                                <span className="text-[10px] text-slate-500">
                                    {new Date(log.createdAt).toLocaleString()}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
