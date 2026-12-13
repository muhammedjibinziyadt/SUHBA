import { MetadataRoute } from 'next';
import { getPublishedArticles, getPublishedIssues } from '@/lib/public-magazine-data';
import { SITE_URL } from '@/lib/site-config';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = SITE_URL;
    const currentDate = new Date();

    const staticEntries: MetadataRoute.Sitemap = [
        {
            url: baseUrl,
            lastModified: currentDate,
            changeFrequency: 'daily',
            priority: 1.0,
        },
        {
            url: `${baseUrl}/magazine`,
            lastModified: currentDate,
            changeFrequency: 'daily',
            priority: 0.95,
        },
        {
            url: `${baseUrl}/contact`,
            lastModified: currentDate,
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/core`,
            lastModified: currentDate,
            changeFrequency: 'monthly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/dars`,
            lastModified: currentDate,
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/suffa`,
            lastModified: currentDate,
            changeFrequency: 'monthly',
            priority: 0.9,
        },
    ];

    try {
        const [issues, articles] = await Promise.all([
            getPublishedIssues(),
            getPublishedArticles(100),
        ]);

        const issueEntries: MetadataRoute.Sitemap = issues.map((issue) => ({
            url: `${baseUrl}/magazine/${issue.slug}`,
            lastModified: issue.publishedAt ? new Date(issue.publishedAt) : currentDate,
            changeFrequency: 'monthly',
            priority: 0.85,
        }));

        const articleEntries: MetadataRoute.Sitemap = articles.map((article) => ({
            url: `${baseUrl}/read/${article.slug}`,
            lastModified: article.publishedAt ? new Date(article.publishedAt) : currentDate,
            changeFrequency: 'monthly',
            priority: 0.8,
        }));

        return [...staticEntries, ...issueEntries, ...articleEntries];
    } catch {
        return staticEntries;
    }
}
