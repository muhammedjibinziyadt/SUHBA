import { Metadata } from "next";
import { ReactNode } from "react";
import { breadcrumbSchema } from "@/lib/structured-data";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://noorululama.org';

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact SUHBA at Jamia Nooriyya Arabiyya Pattikkad. Reach out for inquiries, support, or more information about our programs and activities.",
  keywords: ["contact", "SUHBA", "Jamia Nooriyya", "Pattikkad", "Kerala", "email", "phone"],
  alternates: {
    canonical: `${siteUrl}/contact`,
  },
  openGraph: {
    title: "Contact Us | SUHBA",
    description: "Get in touch with SUHBA for inquiries and support",
    url: `${siteUrl}/contact`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Us | SUHBA",
    description: "Get in touch with SUHBA",
  },
};

export default function ContactLayout({ children }: { children: ReactNode }) {
  const breadcrumbs = breadcrumbSchema([
    { name: 'Home', url: siteUrl },
    { name: 'Contact', url: `${siteUrl}/contact` },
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
