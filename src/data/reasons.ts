/** "Why work with me" cards. */
export interface Reason {
  num: string;
  title: string;
  body: string;
  icon: string;
}

export const REASONS: Reason[] = [
  {
    num: "01",
    title: "One Dev, Full Stack",
    body: "Website, mobile app, backend — one person owns all of it. No hand-offs, nothing lost in translation.",
    icon: "⬡",
  },
  {
    num: "02",
    title: "I Move Fast",
    body: "Quick turnarounds, zero corner-cutting. Your deadline becomes my deadline — always in sight.",
    icon: "◈",
  },
  {
    num: "03",
    title: "You Talk to Me Directly",
    body: "No middlemen, no ticket queues. Based in Indore — meet in person or on a call, from kickoff to launch.",
    icon: "◎",
  },
  {
    num: "04",
    title: "Built to Be Found",
    body: "SEO, GEO & AEO baked in from day one, so customers find you on Google, Maps and AI assistants like ChatGPT.",
    icon: "◇",
  },
  {
    num: "05",
    title: "I Get Small Businesses",
    body: "Lean budgets, real deadlines, owners who wear every hat — been there, shipped that. I build what actually brings customers in.",
    icon: "△",
  },
];
