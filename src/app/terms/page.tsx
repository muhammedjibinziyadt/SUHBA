import CustomSitePage from '@/app/pages/[slug]/page';

export const dynamic = 'force-dynamic';

export default async function TermsPage() {
    return CustomSitePage({ params: Promise.resolve({ slug: 'terms' }) });
}
