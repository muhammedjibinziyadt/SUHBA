import type { Metadata, Viewport } from "next";
import { Noto_Naskh_Arabic, Noto_Serif_Malayalam, Outfit, Poppins } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import ClientNeonCursor from "@/components/ClientNeonCursor";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import Footer from "@/components/ui/footer";
import AnnouncementBar from '@/components/AnnouncementBar';
import Header from "@/components/header";
import NavigationProgress from "@/components/NavigationProgress";
import InaugurationOverlay from "@/components/InaugurationOverlay";
import { organizationSchema, websiteSchema } from "@/lib/structured-data";
import { SITE_URL } from "@/lib/site-config";
import { Suspense } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { AnnouncementProvider } from "@/lib/providers/announcement-provider";
import { SiteSettingsProvider } from "@/lib/providers/site-settings-provider";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
  preload: true,
});

const notoSerifMalayalam = Noto_Serif_Malayalam({
  variable: "--font-noto-serif-malayalam",
  subsets: ["malayalam", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: true,
});

const notoNaskhArabic = Noto_Naskh_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["400", "600"],
  display: "swap",
  preload: false,
});

const siteUrl = SITE_URL;

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#059669' },
    { media: '(prefers-color-scheme: dark)', color: '#047857' },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SUHBA - Islamic Excellence & Education | Jamia Nooriyya Arabiyya",
    template: "%s | SUHBA",
  },
  description: "SUHBA at Jamia Nooriyya Arabiyya Pattikkad - Empowering students through Islamic education, cultural heritage, and community service since 1985.",
  keywords: [
    "SUHBA",
    "SUHBA Dars",
    "Jamia Nooriyya Arabiyya",
    "Islamic Education",
    "Pattikkad",
    "Student Association",
    "Kerala Islamic Education",
    "Malappuram",
    "Arabic Studies",
    "Islamic Scholarship",
    "Student Organization",
    "Community Service",
    "صحبة",
  ],
  authors: [
    { name: "SUHBA" },
    { name: "Jamia Nooriyya Arabiyya Pattikkad" },
  ],
  creator: "SUHBA",
  publisher: "SUHBA",
  formatDetection: {
    email: true,
    address: true,
    telephone: true,
  },
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    title: "SUHBA - Islamic Excellence & Education",
    description: "Empowering students through Islamic knowledge, cultural preservation, and community service at Jamia Nooriyya Arabiyya Pattikkad.",
    siteName: "SUHBA",
  },
  twitter: {
    card: "summary_large_image",
    title: "SUHBA - Islamic Excellence & Education",
    description: "Empowering students through Islamic knowledge and community service",
    creator: "@suhba",
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/manifest.json',
  verification: {
    google: 'KVXemRNq5bBTJadrMPQXLbSxFtPnazEmvfX6uguvd5U',
    // yandex: 'your-yandex-verification-code',
    // bing: 'your-bing-verification-code',
  },
  category: 'education',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        {/* Structured Data for SEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema),
          }}
        />
        {/* Preconnect to improve performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* DNS Prefetch for external resources */}
        <link rel="dns-prefetch" href="https://www.google-analytics.com" />
      </head>
      <body
        className={`${outfit.variable} ${poppins.variable} ${notoSerifMalayalam.variable} ${notoNaskhArabic.variable} font-sans antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Suspense fallback={null}>
            <GoogleAnalytics />
            <NavigationProgress />
          </Suspense>
          <InaugurationOverlay />
          <TooltipProvider delayDuration={0}>
            <AnnouncementProvider>
              <SiteSettingsProvider>
                <ClientNeonCursor />
                <AnnouncementBar />
                <Header />
                {children}
                <Footer />
              </SiteSettingsProvider>
            </AnnouncementProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
