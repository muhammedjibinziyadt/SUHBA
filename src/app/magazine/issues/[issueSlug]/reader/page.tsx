import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import DigitalIssueReader from '@/components/magazine/DigitalIssueReader';
import { getPublishedIssueBySlug } from '@/lib/public-magazine-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ issueSlug: string }>;
}): Promise<Metadata> {
    const { issueSlug } = await params;
    const { issue } = await getPublishedIssueBySlug(issueSlug);
    if (!issue) return { title: 'Reader | SUHBA Magazine' };
    return {
        title: `Reader: ${issue.title} | SUHBA Magazine`,
        description: issue.description,
    };
}

export default async function IssueDigitalReaderPage({
    params,
}: {
    params: Promise<{ issueSlug: string }>;
}) {
    const { issueSlug } = await params;
    const { issue, readerPages } = await getPublishedIssueBySlug(issueSlug);
    if (!issue) notFound();

    return (
        <DigitalIssueReader
            issueId={issue._id}
            issueSlug={issue.slug}
            issueTitle={issue.title}
            volume={issue.volume}
            issueNumber={issue.issueNumber}
            pdfUrl={issue.pdfUrl}
            pages={readerPages}
        />
    );
}
