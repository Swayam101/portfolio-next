/** What I sell. Shown on the homepage (About) and used for structured data and llms.txt. */
export interface Service {
  slug: string;
  /** Card title (short, keyword-led). */
  title: string;
  /** Formal service name for schema.org / AI crawlers. */
  schemaName: string;
  icon: string;
  summary: string;
  points: string[];
}

export const SERVICES: Service[] = [
  {
    slug: "website-development",
    title: "Business Websites",
    schemaName: "Website Design & Development",
    icon: "🌐",
    summary: "Fast websites that look great and get you customers.",
    points: ["Business sites, landing pages & online stores", "Mobile-friendly, quick to load, easy to update"],
  },
  {
    slug: "saas-development",
    title: "Custom Software",
    schemaName: "SaaS Product Development & Custom Business Software",
    icon: "🚀",
    summary: "Tools built for your business — booking systems, dashboards, customer portals.",
    points: ["Automate bookings, payments & customer management", "Replace spreadsheets with software that actually works"],
  },
  {
    slug: "ai-automation",
    title: "AI & Automation",
    schemaName: "AI Automation & Applied AI Development",
    icon: "🤖",
    summary: "AI tools that save your team hours — chatbots, smart forms, automated follow-ups.",
    points: ["Answer customer questions 24/7 with trained chatbots", "Auto-generate quotes, emails & reports"],
  },
  {
    slug: "seo-geo-aeo",
    title: "Get Found Online",
    schemaName: "SEO, Generative Engine Optimization (GEO) & Answer Engine Optimization (AEO)",
    icon: "🔎",
    summary: "Show up when people search for what you sell — on Google, Maps & AI tools.",
    points: ["Local SEO so nearby customers find you", "Get featured on Google Maps & in ChatGPT answers"],
  },
];
