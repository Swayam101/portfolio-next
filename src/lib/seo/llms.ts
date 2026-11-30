import { SITE, SOCIAL, absoluteUrl } from "@/config/site";
import { SERVICES } from "@/data/services";
import { FAQ } from "@/data/faq";
import { PROJECTS } from "@/data/projects";

/**
 * Markdown summaries for AI assistants and crawlers (llms.txt convention) — the GEO surface of the site.
 * Built from the same data as the pages, so they can never drift or link to posts that don't exist.
 */
export interface LlmsPost {
  slug: string;
  title: string;
  subtitle: string;
}

/** Published posts, newest first. Never throws: no database → no posts section. */
export async function loadLlmsPosts(): Promise<LlmsPost[]> {
  try {
    const { getPostsCatalog } = await import("@/features/blog/db");
    const catalog = await getPostsCatalog();
    return [...catalog.series.flatMap((g) => g.posts), ...catalog.categories.flatMap((g) => g.posts), ...catalog.standalone]
      .sort((a, b) => Date.parse(b.publishedAt ?? "") - Date.parse(a.publishedAt ?? ""))
      .map((p) => ({ slug: p.slug, title: p.BLOG_TITLE, subtitle: p.SUBTITLE }));
  } catch {
    return [];
  }
}

const where = `${SITE.location.city}, ${SITE.location.region}, ${SITE.location.country}`;

const header = () => `# ${SITE.authorName} — ${SITE.role} in ${SITE.location.city}

> ${SITE.tagline} Websites, Android & iOS apps, and SEO, GEO & AEO so customers find you on Google, Maps and AI assistants — plus SaaS products, blockchain/Web3 features and applied-AI automation. Based in ${where}; working with businesses across India and abroad.`;

const services = () =>
  `## Services\n\n${SERVICES.map((s) => `- **${s.schemaName}** — ${s.summary} ${s.points.join("; ")}.`).join("\n")}`;

const projects = () =>
  `## Projects\n\n${PROJECTS.map((p) => `- [${p.title}](${absoluteUrl(`/projects/${p.slug}`)}) (${p.year}): ${p.description} Stack: ${p.tags.join(", ")}.`).join("\n")}`;

const posts = (list: LlmsPost[]) =>
  list.length ? `## Writing\n\n${list.map((p) => `- [${p.title}](${absoluteUrl(`/blog/${p.slug}`)}): ${p.subtitle}`).join("\n")}` : "";

const contact = () => `## Contact

- Location: ${where} (meets local clients in person; works remotely across India and worldwide)
- Email: ${SITE.email}
- Contact form: ${absoluteUrl("/#contact-form")}
- GitHub: ${SOCIAL.github}
- LinkedIn: ${SOCIAL.linkedin}
- X / Twitter: ${SOCIAL.x}
- Telegram: ${SOCIAL.telegram}`;

const links = () => `## Key pages

- [Home](${SITE.url}): Services, work, and how to hire ${SITE.name}.
- [Services](${absoluteUrl("/#about")}): Websites, mobile apps, SEO/GEO/AEO, SaaS, blockchain, AI automation.
- [Projects](${absoluteUrl("/#projects")}): Case studies of shipped products.
- [FAQ](${absoluteUrl("/#faq")}): Cost, timelines, GEO vs AEO vs SEO, working outside Indore.
- [Blog](${absoluteUrl("/blog")}): Plain-English writing on technology.`;

/** Short version: /llms.txt */
export function buildLlmsTxt(list: LlmsPost[]): string {
  return [header(), services(), projects(), posts(list), links(), contact()].filter(Boolean).join("\n\n") + "\n";
}

/** Long version with the full FAQ: /llms-full.txt and /index.md */
export function buildLlmsFull(list: LlmsPost[]): string {
  const faq = `## Frequently asked questions\n\n${FAQ.map((f) => `### ${f.question}\n\n${f.answer}`).join("\n\n")}`;
  return [header(), services(), faq, projects(), posts(list), links(), contact()].filter(Boolean).join("\n\n") + "\n";
}

export const markdownResponse = (body: string) =>
  new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
