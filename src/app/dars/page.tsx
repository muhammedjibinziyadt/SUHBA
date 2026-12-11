import DarsSection from '@/components/sections/DarsSection';
import { Metadata } from 'next';
import { breadcrumbSchema } from '@/lib/structured-data';
import { getPublicDarsList } from '@/lib/public-magazine-data';

export const dynamic = 'force-dynamic';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://noorululama.org';

export const metadata: Metadata = {
    title: 'Dars',
    description:
        'Explore Suffa Dars Coordination under SUHBA — integrating classical Islamic scholarship with contemporary excellence and community service.',
    keywords: ['Dars', 'Suffa Dars', 'SUHBA', 'Islamic education', 'Ahlussufa'],
    alternates: {
        canonical: `${siteUrl}/dars`,
    },
    openGraph: {
        title: 'Dars | SUHBA',
        description: 'Explore Suffa Dars Coordination and educational heritage under SUHBA',
        url: `${siteUrl}/dars`,
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Dars | SUHBA',
        description: 'Explore Suffa Dars Coordination under SUHBA',
    },
};

export default async function DarsPage() {
    const darsList = await getPublicDarsList();
    const breadcrumbs = breadcrumbSchema([
        { name: 'Home', url: siteUrl },
        { name: 'Dars', url: `${siteUrl}/dars` },
    ]);

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
            />
            <div className="min-h-screen bg-background text-foreground">
                <DarsSection darsList={darsList} />
            </div>
        </>
    );
}
