/**
 * Homepage FAQ — rendered visibly AND emitted as FAQPage structured data (Google requires both to match).
 * Answer-first, ~40–60 words each so search snippets and AI assistants can quote them directly.
 */
export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ: FaqItem[] = [
  {
    question: "Do you build websites for businesses in Indore?",
    answer:
      "Yes. I'm a freelance website developer based in Indore, Madhya Pradesh. I build fast, mobile-first websites for local businesses — from one-page sites to online stores — with SEO set up from day one, so customers can find you on Google and Maps.",
  },
  {
    question: "How much does a business website cost?",
    answer:
      "It depends on the pages and features you need, so I give a fixed-price quote after a free discovery call — no hourly surprises. A simple business website costs far less than a custom app or SaaS platform, and you only pay for what you actually need.",
  },
  {
    question: "How long does it take to build a website or mobile app?",
    answer:
      "Most business websites go live in one to three weeks. Mobile apps and SaaS MVPs usually take four to twelve weeks, depending on features. You get a clear timeline before we start and a progress update every week.",
  },
  {
    question: "What are GEO and AEO, and how are they different from SEO?",
    answer:
      "SEO helps your website rank on Google. AEO (Answer Engine Optimization) shapes your content so it's chosen as the direct answer in featured snippets and voice search. GEO (Generative Engine Optimization) helps AI assistants like ChatGPT, Gemini and Perplexity recommend and cite your business. I build all three in.",
  },
  {
    question: "Can you build mobile apps for both Android and iOS?",
    answer:
      "Yes. I build cross-platform apps that run on Android and iOS from a single codebase, with features like bookings, payments, push notifications and an admin panel — so you launch on both stores without paying for two separate apps.",
  },
  {
    question: "Do you work with clients outside Indore?",
    answer:
      "Yes. I'm based in Indore and happy to meet local clients in person, and I work remotely with businesses across India and abroad. Everything — calls, updates and handover — works just as smoothly online.",
  },
  {
    question: "Can you add AI automation or blockchain features to my business?",
    answer:
      "Yes. I build applied-AI features like chatbots, AI agents and workflow automation that save your team hours, and Web3 features like wallet logins and on-chain payments — for example ChatZapp, a Solana-powered AI chat platform in my portfolio.",
  },
];
