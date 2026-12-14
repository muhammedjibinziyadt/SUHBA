'use client';

import { useEffect } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import ImageExtension from '@tiptap/extension-image';
import LinkExtension from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import {
    AlignCenter,
    AlignJustify,
    AlignLeft,
    AlignRight,
    Bold,
    Heading2,
    Heading3,
    ImagePlus,
    Italic,
    Languages,
    Link2,
    List,
    ListOrdered,
    Quote,
    Table as TableIcon,
} from 'lucide-react';
import { uploadMediaFile } from '@/lib/upload-client';

interface RichTextEditorProps {
    initialHtml?: string;
    initialText?: string;
    rtl?: boolean;
    onToggleRtl?: () => void;
    placeholder?: string;
    onChange: (payload: { html: string; text: string }) => void;
}

export default function RichTextEditor({
    initialHtml,
    initialText,
    rtl = false,
    onToggleRtl,
    placeholder = 'Write your article here...',
    onChange,
}: RichTextEditorProps) {
    const initialContent =
        initialHtml ||
        (initialText
            ? initialText
                  .split(/\r?\n\s*\r?\n/)
                  .map((p) => `<p>${p.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`)
                  .join('')
            : '<p></p>');

    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit,
            TextAlign.configure({ types: ['heading', 'paragraph'] }),
            Table.configure({ resizable: false }),
            TableRow,
            TableHeader,
            TableCell,
            ImageExtension,
            LinkExtension.configure({ openOnClick: false }),
            Placeholder.configure({ placeholder }),
        ],
        content: initialContent,
        onUpdate({ editor: instance }) {
            onChange({
                html: instance.getHTML(),
                text: instance.getText(),
            });
        },
        editorProps: {
            attributes: {
                dir: rtl ? 'rtl' : 'ltr',
                class: `min-h-[260px] max-h-[480px] overflow-y-auto px-4 py-3 text-sm text-white focus:outline-none prose prose-invert max-w-none leading-relaxed ${
                    rtl ? 'text-right font-arabic' : ''
                }`,
            },
        },
    });

    useEffect(() => {
        if (!editor) return;
        const dom = editor.view.dom;
        dom.setAttribute('dir', rtl ? 'rtl' : 'ltr');
    }, [editor, rtl]);

    const handleInsertImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !editor) return;
        try {
            const url = await uploadMediaFile(file, { category: 'article' });
            editor.chain().focus().setImage({ src: url, alt: file.name }).run();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Image upload failed');
        }
    };

    const handleSetLink = () => {
        if (!editor) return;
        const prev = editor.getAttributes('link').href || '';
        const url = window.prompt('Enter link URL (https://...)', prev);
        if (url === null) return;
        if (!url.trim()) {
            editor.chain().focus().unsetLink().run();
            return;
        }
        editor.chain().focus().setLink({ href: url.trim() }).run();
    };

    if (!editor) {
        return (
            <div className="min-h-[260px] rounded-xl bg-slate-950 border border-slate-800 p-4 text-xs text-slate-500">
                Loading rich text editor...
            </div>
        );
    }

    const btn = (active: boolean) =>
        `p-1.5 rounded-lg text-xs transition-colors ${
            active
                ? 'bg-emerald-600 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
        }`;

    return (
        <div className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
            <div className="flex flex-wrap items-center gap-1 p-2 border-b border-slate-800 bg-slate-900/70">
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                    className={btn(editor.isActive('heading', { level: 2 }))}
                    title="Heading 2"
                >
                    <Heading2 className="w-4 h-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                    className={btn(editor.isActive('heading', { level: 3 }))}
                    title="Heading 3"
                >
                    <Heading3 className="w-4 h-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    className={btn(editor.isActive('bold'))}
                    title="Bold"
                >
                    <Bold className="w-4 h-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    className={btn(editor.isActive('italic'))}
                    title="Italic"
                >
                    <Italic className="w-4 h-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    className={btn(editor.isActive('bulletList'))}
                    title="Bullet List"
                >
                    <List className="w-4 h-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    className={btn(editor.isActive('orderedList'))}
                    title="Numbered List"
                >
                    <ListOrdered className="w-4 h-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBlockquote().run()}
                    className={btn(editor.isActive('blockquote'))}
                    title="Blockquote"
                >
                    <Quote className="w-4 h-4" />
                </button>
                <button
                    type="button"
                    onClick={handleSetLink}
                    className={btn(editor.isActive('link'))}
                    title="Insert Link"
                >
                    <Link2 className="w-4 h-4" />
                </button>
                <label className={`${btn(false)} cursor-pointer`} title="Insert Image">
                    <ImagePlus className="w-4 h-4" />
                    <input type="file" accept="image/*" onChange={handleInsertImage} className="hidden" />
                </label>
                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
                    }
                    className={btn(editor.isActive('table'))}
                    title="Insert Table"
                >
                    <TableIcon className="w-4 h-4" />
                </button>
                <span className="h-4 w-px bg-slate-800 mx-1" />
                <button
                    type="button"
                    onClick={() => editor.chain().focus().setTextAlign('left').run()}
                    className={btn(editor.isActive({ textAlign: 'left' }))}
                    title="Align Left"
                >
                    <AlignLeft className="w-4 h-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().setTextAlign('center').run()}
                    className={btn(editor.isActive({ textAlign: 'center' }))}
                    title="Align Center"
                >
                    <AlignCenter className="w-4 h-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().setTextAlign('right').run()}
                    className={btn(editor.isActive({ textAlign: 'right' }))}
                    title="Align Right"
                >
                    <AlignRight className="w-4 h-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().setTextAlign('justify').run()}
                    className={btn(editor.isActive({ textAlign: 'justify' }))}
                    title="Justify"
                >
                    <AlignJustify className="w-4 h-4" />
                </button>
                {onToggleRtl && (
                    <button
                        type="button"
                        onClick={onToggleRtl}
                        className={`ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                            rtl
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-800 text-slate-300 hover:text-white'
                        }`}
                    >
                        <Languages className="w-3.5 h-3.5" />
                        <span>{rtl ? 'RTL (Arabic)' : 'LTR'}</span>
                    </button>
                )}
            </div>
            <EditorContent editor={editor} />
        </div>
    );
}
