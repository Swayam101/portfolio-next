import { SITE, SOCIAL, absoluteUrl } from "@/config/site";
import { FAQ } from "@/data/faq";
import { SERVICES } from "@/data/services";

const CONTEXT = "https://schema.org";

const author = { "@type": "Person", name: SITE.authorName, url: SITE.url } as const;

const address = {
  "@type": "PostalAddress",
  addressLocality: SITE.location.city,
  addressRegion: SITE.location.region,
  addressCountry: SITE.location.countryCode,
} as const;

const areaServed = [
  { "@type": "City", name: SITE.location.city },
  { "@type": "State", name: SITE.location.region },
  { "@type": "Country", name: SITE.location.country },
];

export const personJsonLd = {
  "@context": CONTEXT,
  "@type": "Person",
  name: SITE.authorName,
  jobTitle: SITE.role,
  description: SITE.tagline,
  url: SITE.url,
  email: SITE.email,
  address,
  sameAs: Object.values(SOCIAL),
  knowsAbout: [
    "Website Development",
    "Mobile App Development",
    "Search Engine Optimization (SEO)",
    "Generative Engine Optimization (GEO)",
    "Answer Engine Optimization (AEO)",
    "SaaS Development",
    "Blockchain & Web3",
    "AI Automation",
    "React",
    "Next.js",
    "Node.js",
    "TypeScript",
  ],
  knowsLanguage: ["English", "Hindi"],
};

export const websiteJsonLd = {
  "@context": CONTEXT,
  "@type": "WebSite",
  name: `${SITE.authorName} — ${SITE.role}`,
  url: SITE.url,
  description: SITE.tagline,
  author,
};

/** Local, service-area business listing: where I work and what I offer. */
export const professionalServiceJsonLd = {
  "@context": CONTEXT,
  "@type": "ProfessionalService",
  name: `${SITE.authorName} — Website & App Development in ${SITE.location.city}`,
  description: `${SITE.tagline} Also SaaS, blockchain and AI automation.`,
  url: SITE.url,
  email: SITE.email,
  image: absoluteUrl("/opengraph-image"),
  address,
  areaServed,
  founder: author,
  serviceType: SERVICES.map((s) => s.schemaName),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Services",
    itemListElement: SERVICES.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.schemaName, description: s.summary, areaServed },
    })),
  },
};

/** Mirrors the visible FAQ section. */
export const faqJsonLd = {
  "@context": CONTEXT,
  "@type": "FAQPage",
  mainEntity: FAQ.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: { "@type": "Answer", text: f.answer },
  })),
};

/** Breadcrumb list starting at Home; pass the trail after Home as [name, path] pairs. */
export function breadcrumbJsonLd(trail: [name: string, path: string][] = []) {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: [["Home", ""] as const, ...trail].map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: absoluteUrl(path),
    })),
  };
}

export function articleJsonLd(input: {
  title: string;
  description: string;
  path: string;
  datePublished?: string;
  dateModified?: string;
  image?: string;
}) {
  return {
    "@context": CONTEXT,
    "@type": "Article",
    headline: input.title,
    description: input.description,
    author,
    publisher: author,
    datePublished: input.datePublished,
    dateModified: input.dateModified ?? input.datePublished,
    image: input.image,
    url: absoluteUrl(input.path),
    mainEntityOfPage: absoluteUrl(input.path),
  };
}
