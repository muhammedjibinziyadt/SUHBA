import SubWingsSection from '@/components/sections/SubWingsSection';
import React from 'react';
import { Metadata } from 'next';
import { breadcrumbSchema } from '@/lib/structured-data';
import dbConnect from '@/lib/db';
import { SubWingLeader } from '@/lib/models';
import { INITIAL_SUBWING_LEADERS, type SubWingLeaderSeed } from '@/data/seed-data';

export const dynamic = 'force-dynamic';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://noorululama.org';

export const metadata: Metadata = {
  title: 'Sub Wings',
  description:
    'Explore the diverse sub wings of SUHBA - specialized programs dedicated to Islamic education, cultural activities, social welfare, and student development.',
  keywords: ['sub wings', 'programs', 'Islamic education', 'cultural activities', 'student programs', 'SUHBA'],
  alternates: {
    canonical: `${siteUrl}/subwing`,
  },
  openGraph: {
    title: 'Sub Wings | SUHBA Educational Programs',
    description: 'Discover our specialized programs and activities for holistic student development',
    url: `${siteUrl}/subwing`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sub Wings | SUHBA',
    description: 'Explore our diverse educational and service programs',
  },
};

async function getSubWingLeaders(): Promise<SubWingLeaderSeed[]> {
  try {
    await dbConnect();
    const count = await SubWingLeader.countDocuments();
    if (count === 0) {
      await SubWingLeader.insertMany(INITIAL_SUBWING_LEADERS);
    }
    const leaders = await SubWingLeader.find({}).lean();
    return leaders.map((item) => ({
      subWingTitle: item.subWingTitle,
      chairman: {
        name: item.chairman?.name || '',
        image: item.chairman?.image || '',
        department: item.chairman?.department || '',
        location: item.chairman?.location || '',
        phone: item.chairman?.phone || '',
      },
      convener: {
        name: item.convener?.name || '',
        image: item.convener?.image || '',
        department: item.convener?.department || '',
        location: item.convener?.location || '',
        phone: item.convener?.phone || '',
      },
    }));
  } catch (error) {
    console.error('SSR subwing leaders load failed, using seed fallback:', error);
    return INITIAL_SUBWING_LEADERS;
  }
}

export default async function SubWingPage() {
  const leaders = await getSubWingLeaders();
  const breadcrumbs = breadcrumbSchema([
    { name: 'Home', url: siteUrl },
    { name: 'Sub Wings', url: `${siteUrl}/subwing` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <div className="min-h-screen bg-background text-foreground">
        <SubWingsSection initialLeaders={leaders} />
      </div>
    </>
  );
}
