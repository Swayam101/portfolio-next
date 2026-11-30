import type { Metadata, Viewport } from "next";
import "./globals.css";
import { palette, themeCss } from "@/config/theme";
import { SITE, absoluteUrl } from "@/config/site";
import { AnalyticsScripts } from "@/features/analytics/components/AnalyticsScripts";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  breadcrumbJsonLd,
  faqJsonLd,
  personJsonLd,
  professionalServiceJsonLd,
  websiteJsonLd,
} from "@/lib/seo/jsonLd";

export const viewport: Viewport = {
  themeColor: palette.yaleBlue,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Freelance Website & App Developer in Indore | Swayam",
    template: `%s | ${SITE.name}`,
  },
  description:
    "Freelance website & mobile app developer in Indore helping businesses go online. SEO, GEO & AEO built in — plus SaaS, blockchain and AI automation.",
  keywords: [
    "freelance website developer in Indore",
    "website development Indore",
    "mobile app developer Indore",
    "SEO services Indore",
    "GEO and AEO services",
    "website for small business",
    "SaaS development",
    "blockchain developer",
    "AI automation for business",
    "Swayam Prajapat",
  ],
  authors: [{ name: SITE.name }],
  creator: SITE.authorName,
  publisher: SITE.authorName,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    title: "Freelance Website & App Developer in Indore | Swayam",
    description:
      "Freelance website & mobile app developer in Indore helping businesses go online. SEO, GEO & AEO built in — plus SaaS, blockchain and AI automation.",
    url: SITE.url,
    siteName: SITE.name,
    locale: "en_IN",
    images: [
      {
        url: "/astronaut.webp",
        width: 1200,
        height: 630,
        alt: `${SITE.authorName} — ${SITE.role} in ${SITE.location.city}`,
        type: "image/webp",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Freelance Website & App Developer in Indore | Swayam",
    description:
      "Websites, mobile apps, SEO, GEO & AEO for businesses in Indore and across India — plus SaaS, blockchain and AI automation.",
    images: ["/astronaut.webp"],
    creator: SITE.twitterHandle,
    site: SITE.twitterHandle,
  },
  alternates: {
    canonical: SITE.url,
    types: {
      "text/markdown": absoluteUrl("/llms.txt"),
    },
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/favicon.ico",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "technology",
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <style id="theme-tokens" dangerouslySetInnerHTML={{ __html: themeCss }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Lora:ital,wght@0,600;1,400&family=SN+Pro:ital,wght@0,200..900;1,200..900&display=swap"
        />
        <link rel="preload" href="/astronaut.webp" as="image" />
        <link rel="preload" href="/isit2.webp" as="image" />
        <link
          rel="alternate"
          type="text/markdown"
          href="/llms.txt"
          title="Agent Markdown Summary (llms.txt)"
        />
        <AnalyticsScripts />
        <JsonLd data={personJsonLd} />
        <JsonLd data={websiteJsonLd} />
        <JsonLd data={professionalServiceJsonLd} />
        <JsonLd data={breadcrumbJsonLd()} />
        <JsonLd data={faqJsonLd} />
      </head>
      <body>{children}</body>
    </html>
  );
}
