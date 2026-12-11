import { Metadata } from "next";
import { ReactNode } from "react";
import { breadcrumbSchema } from "@/lib/structured-data";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://noorululama.org';

export const metadata: Metadata = {
  title: "Core Committee",
  description: "Meet the dedicated leaders of SUHBA. Our core committee works tirelessly to serve the student community and uphold Islamic values and educational excellence.",
  keywords: ["core committee", "leadership", "student leaders", "SUHBA", "president", "secretary"],
  alternates: {
    canonical: `${siteUrl}/core`,
  },
  openGraph: {
    title: "Core Committee | SUHBA Leadership Team",
    description: "Meet our dedicated student leaders serving the SUHBA community",
    url: `${siteUrl}/core`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Core Committee | SUHBA",
    description: "Meet our dedicated student leadership team",
  },
};

export default function CoreLayout({ children }: { children: ReactNode }) {
  const breadcrumbs = breadcrumbSchema([
    { name: 'Home', url: siteUrl },
    { name: 'Core Committee', url: `${siteUrl}/core` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      {children}
    </>
  );
}
