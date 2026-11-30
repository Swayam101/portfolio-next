import yaml from "js-yaml";
import type {
  BlogComponent,
  BlogPost,
  BlogSection,
  CalloutStyle,
  ImageAspect,
  ImagePlacement,
} from "./types";

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** YAML happily turns `NUM: 1` into a number — accept scalars as text. */
const text = (v: unknown): string =>
  typeof v === "string" ? v : typeof v === "number" || typeof v === "boolean" ? String(v) : "";

function normaliseComponent(raw: Record<string, unknown>): BlogComponent | null {
  // ── Shape A: { type: "IMAGE", TITLE: ..., SRC: ... }  (flat)
  // ── Shape B: { IMAGE: { TITLE: ..., SRC: ... } }      (nested key)
  // Detect which shape we have and normalise to flat.

  let type: string | undefined;
  let c: Record<string, unknown>;

  if (typeof raw.type === "string") {
    // Shape A — already flat
    type = raw.type.toUpperCase();
    c = raw;
  } else {
    // Shape B — find the key that is the type name
    const key = Object.keys(raw).find((k) =>
      ["IMAGE", "STAT_STRIP", "GRID", "CALLOUT", "PULL_QUOTE"].includes(k.toUpperCase())
    );
    if (!key) {
      return null;
    }
    type = key.toUpperCase();
    c = (raw[key] ?? {}) as Record<string, unknown>;
  }

  switch (type) {
    case "IMAGE":
      return {
        type: "IMAGE",
        TITLE: text(c.CAPTION ?? c.TITLE),
        DESCRIPTION: text(c.DESCRIPTION),
        ASPECT: (c.ASPECT as ImageAspect) ?? "wide",
        PLACEMENT: (c.PLACEMENT as ImagePlacement) ?? "end_of_section",
        SRC: text(c.SRC) || undefined,
      };

    case "STAT_STRIP":
      return {
        type: "STAT_STRIP",
        STATS: (Array.isArray(c.STATS) ? c.STATS.filter(isRecord) : []).map((s) => ({
          NUM: text(s.NUM ?? s.VALUE),
          LABEL: text(s.LABEL),
        })),
      };

    case "GRID":
      return {
        type: "GRID",
        ITEMS: (Array.isArray(c.ITEMS) ? c.ITEMS.filter(isRecord) : []).map((item, i) => ({
          NUM: text(item.NUM) || String(i + 1).padStart(2, "0"),
          LABEL: text(item.LABEL),
          TITLE: text(item.TITLE),
          BODY: text(item.BODY),
        })),
      };

    case "CALLOUT":
      return {
        type: "CALLOUT",
        STYLE: (c.STYLE as CalloutStyle) ?? "gold",
        TEXT: text(c.TEXT),
      };

    case "PULL_QUOTE":
      return {
        type: "PULL_QUOTE",
        TEXT: text(c.TEXT),
      };

    default:
      return null;
  }
}

/** Thrown when post YAML is structurally invalid; `message` is shown to the author. */
export class BlogYamlError extends Error {}

/**
 * Parses and validates post YAML. Throws `BlogYamlError` (or a js-yaml syntax error)
 * with a human-readable message when the post can't be rendered.
 */
export function parseBlogYaml(raw: string): BlogPost {
  const doc = yaml.load(raw);
  if (!isRecord(doc)) throw new BlogYamlError("The YAML must be a mapping with BLOG_TITLE, SECTIONS, …");

  const title = text(doc.BLOG_TITLE).trim();
  if (!title) throw new BlogYamlError("BLOG_TITLE is required.");

  if (!Array.isArray(doc.SECTIONS) || doc.SECTIONS.length === 0) {
    throw new BlogYamlError("SECTIONS must be a list with at least one SECTION.");
  }

  const sections: BlogSection[] = doc.SECTIONS.map((item, i) => {
    const s = isRecord(item) ? item.SECTION : undefined;
    if (!isRecord(s)) throw new BlogYamlError(`SECTIONS[${i + 1}] must look like "- SECTION: {...}".`);
    if (s.COMPONENTS != null && !Array.isArray(s.COMPONENTS)) {
      throw new BlogYamlError(`SECTIONS[${i + 1}].COMPONENTS must be a list.`);
    }
    const components = ((s.COMPONENTS ?? []) as unknown[])
      .filter(isRecord)
      .map(normaliseComponent)
      .filter((c): c is BlogComponent => c !== null);

    return {
      SECTION: {
        NUM: text(s.NUM) || String(i + 1),
        TITLE: text(s.TITLE),
        DROP_CAP: Boolean(s.DROP_CAP),
        CONTENT: text(s.CONTENT),
        COMPONENTS: components,
      },
    };
  });

  // The contents menu links to sections by position, so it must match them 1:1.
  // Use the author's SIDEBAR_TOC labels when they line up, otherwise derive from the sections.
  const rawToc = Array.isArray(doc.SIDEBAR_TOC) ? doc.SIDEBAR_TOC.filter(isRecord) : [];
  const SIDEBAR_TOC =
    rawToc.length === sections.length
      ? rawToc.map((t, i) => ({ NUM: text(t.NUM) || sections[i].SECTION.NUM, TITLE: text(t.TITLE) || sections[i].SECTION.TITLE }))
      : sections.map(({ SECTION }) => ({ NUM: SECTION.NUM, TITLE: SECTION.TITLE }));

  return {
    BLOG_TITLE: title,
    KICKER: text(doc.KICKER),
    SUBTITLE: text(doc.SUBTITLE),
    CLOSING_QUOTE: text(doc.CLOSING_QUOTE),
    SECTIONS: sections,
    SIDEBAR_TOC,
  };
}

/** True when an image SRC is a real, publishable URL (not empty or a template placeholder). */
export function hasRealImageSrc(src?: string): src is string {
  return !!src && src.trim() !== "" && !/placeholder/i.test(src);
}

/** Non-blocking issues worth telling the author about before publishing. */
export function getPostWarnings(post: BlogPost): string[] {
  const warnings: string[] = [];
  let fig = 0;
  for (const { SECTION } of post.SECTIONS) {
    if (!SECTION.TITLE) warnings.push(`Section ${SECTION.NUM} has no TITLE.`);
    if (!SECTION.CONTENT.trim()) warnings.push(`Section ${SECTION.NUM} has no CONTENT.`);
    for (const c of SECTION.COMPONENTS) {
      if (c.type !== "IMAGE") continue;
      fig++;
      if (!hasRealImageSrc(c.SRC)) warnings.push(`Image ${fig} ("${c.TITLE || "untitled"}") has no SRC yet — it will be hidden on the site.`);
    }
  }
  if (!post.SUBTITLE) warnings.push("SUBTITLE is empty (used as the search description).");
  return warnings;
}
