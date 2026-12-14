import { MetadataRoute } from 'next';
import { getPublishedArticles, getPublishedIssues } from '@/lib/public-magazine-data';
import { SITE_URL } from '@/lib/site-config';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = SITE_URL;
    const currentDate = new Date();

    const staticPaths = [
        { path: '', priority: 1.0, freq: 'daily' as const },
        { path: '/magazine', priority: 0.95, freq: 'daily' as const },
        { path: '/magazine/current-issue', priority: 0.9, freq: 'weekly' as const },
        { path: '/magazine/issues', priority: 0.85, freq: 'weekly' as const },
        { path: '/magazine/articles', priority: 0.85, freq: 'daily' as const },
        { path: '/magazine/categories', priority: 0.8, freq: 'weekly' as const },
        { path: '/magazine/authors', priority: 0.8, freq: 'weekly' as const },
        { path: '/magazine/dars', priority: 0.8, freq: 'weekly' as const },
        { path: '/magazine/search', priority: 0.75, freq: 'weekly' as const },
        { path: '/magazine/about', priority: 0.75, freq: 'monthly' as const },
        { path: '/magazine/editorial-board', priority: 0.75, freq: 'monthly' as const },
        { path: '/contact', priority: 0.8, freq: 'monthly' as const },
        { path: '/core', priority: 0.9, freq: 'monthly' as const },
        { path: '/dars', priority: 0.9, freq: 'weekly' as const },
        { path: '/suffa', priority: 0.9, freq: 'monthly' as const },
    ];

    const staticEntries: MetadataRoute.Sitemap = staticPaths.map((item) => ({
        url: `${baseUrl}${item.path}`,
        lastModified: currentDate,
        changeFrequency: item.freq,
        priority: item.priority,
    }));

    try {
        const [issues, articles] = await Promise.all([
            getPublishedIssues(),
            getPublishedArticles(100),
        ]);

        const issueEntries: MetadataRoute.Sitemap = issues.map((issue) => ({
            url: `${baseUrl}/magazine/issues/${issue.slug}`,
            lastModified: issue.publishedAt ? new Date(issue.publishedAt) : currentDate,
            changeFrequency: 'monthly',
            priority: 0.85,
        }));

        const articleEntries: MetadataRoute.Sitemap = articles.map((article) => ({
            url: `${baseUrl}/magazine/articles/${article.slug}`,
            lastModified: article.publishedAt ? new Date(article.publishedAt) : currentDate,
            changeFrequency: 'monthly',
            priority: 0.8,
        }));

        return [...staticEntries, ...issueEntries, ...articleEntries];
    } catch {
        return staticEntries;
    }
}
