import AboutSection from '@/components/sections/AboutSection';
import HeroSection from '@/components/sections/HeroSection';
import StatsSection from '@/components/sections/StatsSection';
import BannerSection, { type BannerItem } from '@/components/sections/BannerSection';
import CustomHomeSection from '@/components/sections/CustomHomeSection';
import InaugurationOverlay from '@/components/InaugurationOverlay';
import dbConnect from '@/lib/db';

const INAUGURATION_PRECHECK_SCRIPT = `(function(){try{var p=new URLSearchParams(window.location.search);var force=p.get('inauguration')==='preview'||p.get('launch')==='preview';if(!force&&window.sessionStorage.getItem('suhba_inauguration_seen_v1')==='1'){document.documentElement.setAttribute('data-suhba-launch','seen');}}catch(e){}})();`;
import { Banner, MagazineSettings } from '@/lib/models';
import { cachedQuery } from '@/lib/server-cache';
import { normalizeWebsiteCms } from '@/lib/website-cms';
import { Metadata } from 'next';
import { Suspense } from 'react';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    try {
        await dbConnect();
        const settings = (await MagazineSettings.findOne({ key: 'default' })
            .select('homepageSeoTitle homepageSeoDescription siteTitle siteDescription ogImage robotsIndex robotsFollow canonicalUrl')
            .lean()) as Record<string, unknown> | null;

        const title = String(settings?.homepageSeoTitle || settings?.siteTitle || 'Home | SUHBA - Islamic Excellence & Education');
        const description = String(
            settings?.homepageSeoDescription ||
                settings?.siteDescription ||
                'Welcome to SUHBA at Jamia Nooriyya Arabiyya Pattikkad. Join us in our journey of Islamic education, cultural preservation, and community service.'
        );

        return {
            title,
            description,
            robots: {
                index: settings?.robotsIndex !== false,
                follow: settings?.robotsFollow !== false,
            },
            alternates: settings?.canonicalUrl ? { canonical: String(settings.canonicalUrl) } : undefined,
        };
    } catch {
        return {
            title: 'Home | SUHBA - Islamic Excellence & Education',
            description:
                'Welcome to SUHBA at Jamia Nooriyya Arabiyya Pattikkad. Join us in our journey of Islamic education, cultural preservation, and community service.',
        };
    }
}

async function getActiveBanners(): Promise<BannerItem[]> {
    return cachedQuery('pub:home:banners', 60, async () => {
        try {
            await dbConnect();
            const now = new Date();
            const banners = await Banner.find({
                isActive: true,
                $and: [
                    { $or: [{ startDate: { $exists: false } }, { startDate: null }, { startDate: { $lte: now } }] },
                    { $or: [{ endDate: { $exists: false } }, { endDate: null }, { endDate: { $gte: now } }] },
                ],
            })
                .select('imageUrl link title order')
                .sort({ order: 1, createdAt: -1 })
                .lean();
            return banners.map((b) => ({
                _id: String(b._id),
                imageUrl: b.imageUrl,
                link: b.link || undefined,
                title: b.title || undefined,
            }));
        } catch (error) {
            console.error('SSR banners load failed:', error);
            return [];
        }
    });
}

async function ActiveBannersSection() {
    const banners = await getActiveBanners();
    return <BannerSection initialBanners={banners} />;
}

export default async function Home() {
    let rawSettings: Record<string, unknown> | null = null;
    try {
        await dbConnect();
        rawSettings = (await MagazineSettings.findOne({ key: 'default' }).lean()) as Record<string, unknown> | null;
    } catch {
        // Fallback to defaults
    }

    const cms = normalizeWebsiteCms(rawSettings);
    const activeSections = cms.homeSectionsConfig.filter((s) => s.enabled !== false);

    return (
        <>
            <script
                dangerouslySetInnerHTML={{
                    __html: INAUGURATION_PRECHECK_SCRIPT,
                }}
            />
            <InaugurationOverlay />
            <main className="min-h-screen bg-background text-foreground">
                {activeSections.map((sec) => {
                    if (sec.type === 'hero') {
                        return <HeroSection key={sec.id} initialConfig={cms.heroConfig} />;
                    }
                    if (sec.type === 'banners') {
                        return (
                            <Suspense key={sec.id} fallback={null}>
                                <ActiveBannersSection />
                            </Suspense>
                        );
                    }
                    if (sec.type === 'about') {
                        return <AboutSection key={sec.id} initialConfig={cms.aboutConfig} />;
                    }
                    if (sec.type === 'stats') {
                        return <StatsSection key={sec.id} initialConfig={cms.statsConfig} />;
                    }
                    return <CustomHomeSection key={sec.id} section={sec} />;
                })}
            </main>
        </>
    );
}
