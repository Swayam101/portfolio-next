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
    summary: "Fast, mobile-first websites that turn visitors into enquiries.",
    points: ["Business sites, landing pages & online stores", "Quick to load, easy to update, built to rank"],
  },
  {
    slug: "mobile-app-development",
    title: "Mobile Apps",
    schemaName: "Mobile App Development (Android & iOS)",
    icon: "📱",
    summary: "Android & iOS apps your customers actually keep.",
    points: ["One codebase for Android and iOS", "Bookings, payments, notifications & admin panels"],
  },
  {
    slug: "seo-geo-aeo",
    title: "SEO, GEO & AEO",
    schemaName: "SEO, Generative Engine Optimization (GEO) & Answer Engine Optimization (AEO)",
    icon: "🔎",
    summary: "Get found on Google, Maps and AI assistants like ChatGPT.",
    points: ["Local SEO & Google Business Profile", "Answer-ready content & schema for AI search"],
  },
  {
    slug: "saas-development",
    title: "SaaS Products",
    schemaName: "SaaS Product Development",
    icon: "🚀",
    summary: "From idea to a subscription product people pay for.",
    points: ["MVPs, dashboards, logins & billing", "Marketplaces and multi-user platforms"],
  },
  {
    slug: "blockchain-development",
    title: "Blockchain & Web3",
    schemaName: "Blockchain & Web3 Development",
    icon: "⛓️",
    summary: "Wallet logins, tokens and on-chain payments.",
    points: ["Solana wallet sign-in & credit systems", "On-chain payments with a clean, normal-person UI"],
  },
  {
    slug: "ai-automation",
    title: "Applied AI & Automation",
    schemaName: "AI Automation & Applied AI Development",
    icon: "🤖",
    summary: "AI that saves your team hours every week.",
    points: ["Chatbots & AI agents trained on your business", "Automated leads, follow-ups & paperwork"],
  },
];
