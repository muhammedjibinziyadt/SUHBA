export type MagazineBlockType =
    | 'section_divider'
    | 'heading'
    | 'subtitle'
    | 'paragraph'
    | 'rich_text'
    | 'image'
    | 'full_image'
    | 'two_column'
    | 'three_column'
    | 'pull_quote'
    | 'arabic_text'
    | 'poetry_block'
    | 'author_info'
    | 'references'
    | 'image_caption';

export interface MagazineBlock {
    id: string;
    type: MagazineBlockType;
    content: string;
    secondaryContent?: string;
    thirdContent?: string;
    mediaUrl?: string;
    caption?: string;
    align?: 'left' | 'center' | 'right' | 'justify';
    rtl?: boolean;
    attribution?: string;
    items?: string[];
}

export interface MagazineIssuePage {
    id: string;
    pageNumber: number;
    title: string;
    sectionTitle?: string;
    articleId?: string;
    blocks: MagazineBlock[];
}

export interface MagazineIssueSection {
    id: string;
    title: string;
    description?: string;
    articleIds: string[];
}

export const BLOCK_CATALOG: Array<{ type: MagazineBlockType; label: string }> = [
    { type: 'section_divider', label: 'Section Divider' },
    { type: 'heading', label: 'Article Heading' },
    { type: 'subtitle', label: 'Subtitle' },
    { type: 'paragraph', label: 'Paragraph' },
    { type: 'rich_text', label: 'Rich Text' },
    { type: 'image', label: 'Image' },
    { type: 'full_image', label: 'Full-width Image' },
    { type: 'two_column', label: 'Two-column Text' },
    { type: 'three_column', label: 'Three-column Text' },
    { type: 'pull_quote', label: 'Pull Quote' },
    { type: 'arabic_text', label: 'Arabic Text (RTL)' },
    { type: 'poetry_block', label: 'Poetry Block' },
    { type: 'author_info', label: 'Author Information' },
    { type: 'references', label: 'Reference List' },
    { type: 'image_caption', label: 'Image Caption' },
];

export interface ArticleSeedForPages {
    _id: string;
    title: string;
    subtitle?: string;
    content: string;
    contentHtml?: string;
    coverImage?: string;
    category: string;
    language?: string;
    authorName: string;
    darsName?: string;
    references?: string[];
}

/**
 * Deterministically builds structured issue pages from linked articles when no manual
 * IssueBuilder pages have been customized yet, preserving real sequential page numbers.
 */
export function buildDefaultPagesFromArticles(
    articles: ArticleSeedForPages[],
    issueTitle?: string,
    editorsNote?: string
): MagazineIssuePage[] {
    const pages: MagazineIssuePage[] = [];

    if (editorsNote) {
        pages.push({
            id: 'page-editorial-note',
            pageNumber: 1,
            title: issueTitle || 'Editorial Note',
            sectionTitle: 'Editorial',
            blocks: [
                { id: 'ed-div', type: 'section_divider', content: 'Editorial Note' },
                { id: 'ed-head', type: 'heading', content: issueTitle || 'Editorial Note' },
                { id: 'ed-body', type: 'paragraph', content: editorsNote },
            ],
        });
    }

    articles.forEach((art, idx) => {
        const blocks: MagazineBlock[] = [
            { id: `${art._id}-sec`, type: 'section_divider', content: art.category },
            {
                id: `${art._id}-head`,
                type: 'heading',
                content: art.title,
                rtl: art.language === 'ar',
            },
        ];

        if (art.subtitle) {
            blocks.push({
                id: `${art._id}-sub`,
                type: 'subtitle',
                content: art.subtitle,
                rtl: art.language === 'ar',
            });
        }

        blocks.push({
            id: `${art._id}-author`,
            type: 'author_info',
            content: art.authorName,
            attribution: art.darsName || '',
        });

        if (art.coverImage) {
            blocks.push({
                id: `${art._id}-img`,
                type: 'image',
                content: '',
                mediaUrl: art.coverImage,
                caption: art.title,
            });
        }

        if (art.contentHtml) {
            blocks.push({
                id: `${art._id}-html`,
                type: 'rich_text',
                content: art.contentHtml,
                rtl: art.language === 'ar',
            });
        } else {
            blocks.push({
                id: `${art._id}-body`,
                type: art.language === 'ar' ? 'arabic_text' : 'paragraph',
                content: art.content,
                rtl: art.language === 'ar',
            });
        }

        if (Array.isArray(art.references) && art.references.length > 0) {
            blocks.push({
                id: `${art._id}-refs`,
                type: 'references',
                content: 'References',
                items: art.references,
            });
        }

        pages.push({
            id: `page-${art._id}-${idx}`,
            pageNumber: pages.length + 1,
            title: art.title,
            sectionTitle: art.category,
            articleId: art._id,
            blocks,
        });
    });

    return pages;
}
