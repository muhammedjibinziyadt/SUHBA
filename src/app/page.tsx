import FacultySection from "@/components/sections/FacultySection";
import AboutSection from "@/components/sections/AboutSection";
import HeroSection from "@/components/sections/HeroSection";
import StatsSection from "@/components/sections/StatsSection";
import CTASection from "@/components/sections/CTASection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import BannerSection, { type BannerItem } from "@/components/sections/BannerSection";
import dbConnect from "@/lib/db";
import { Banner } from "@/lib/models";
import { cachedQuery } from "@/lib/server-cache";
import { Metadata } from "next";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Home | SUHBA - Islamic Excellence & Education",
  description: "Welcome to SUHBA at Jamia Nooriyya Arabiyya Pattikkad. Join us in our journey of Islamic education, cultural preservation, and community service.",
};

async function getActiveBanners(): Promise<BannerItem[]> {
  return cachedQuery("pub:home:banners", 60, async () => {
    try {
      await dbConnect();
      const banners = await Banner.find({ isActive: true })
        .select("imageUrl link title")
        .sort({ createdAt: -1 })
        .lean();
      return banners.map((b) => ({
        _id: String(b._id),
        imageUrl: b.imageUrl,
        link: b.link || undefined,
        title: b.title || undefined,
      }));
    } catch (error) {
      console.error("SSR banners load failed:", error);
      return [];
    }
  });
}

async function ActiveBannersSection() {
  const banners = await getActiveBanners();
  return <BannerSection initialBanners={banners} />;
}

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <HeroSection />
      <Suspense fallback={null}>
        <ActiveBannersSection />
      </Suspense>
      <AboutSection />
      <StatsSection />
      <FacultySection />
      <TestimonialsSection />
      <CTASection />
    </main>
  );
}
