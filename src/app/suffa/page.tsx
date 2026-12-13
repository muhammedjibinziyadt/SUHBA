import { Metadata } from 'next';
import SuffaSection from '@/components/sections/SuffaSection';
import { breadcrumbSchema } from '@/lib/structured-data';
import { SITE_URL } from '@/lib/site-config';

export const metadata: Metadata = {
    title: 'Suffa',
    description:
        'Explore the Suffa Dars tradition under SUHBA — integrating classical Islamic scholarship with contemporary excellence and community service.',
    keywords: ['Suffa', 'Suffa Dars', 'Ahlussufa', 'SUHBA', 'Islamic education'],
    alternates: {
        canonical: `${SITE_URL}/suffa`,
    },
    openGraph: {
        title: 'Suffa | SUHBA',
        description: 'Explore the Suffa Dars heritage and educational pillars under SUHBA',
        url: `${SITE_URL}/suffa`,
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Suffa | SUHBA',
        description: 'Explore the Suffa Dars heritage under SUHBA',
    },
};

export default function SuffaPage() {
    const breadcrumbs = breadcrumbSchema([
        { name: 'Home', url: SITE_URL },
        { name: 'Suffa', url: `${SITE_URL}/suffa` },
    ]);

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
            />
            <div className="min-h-screen bg-background text-foreground">
                <SuffaSection />
            </div>
        </>
    );
}
