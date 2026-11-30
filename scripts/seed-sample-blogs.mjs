#!/usr/bin/env node
/**
 * Seeds sample blog posts that exercise every blog feature (all components, image
 * placements/aspects, series, categories, translations, hidden posts, custom OG image…).
 *
 * Posts go through the real admin API, so they are validated exactly like hand-written ones.
 * Sample slugs all start with "sample-". Re-running updates them instead of duplicating.
 *
 *   node scripts/seed-sample-blogs.mjs --url http://localhost:3125 --key <BLOG_API_KEY> [--hidden]
 *
 * --hidden saves every sample as hidden (admin-only) — use it when seeding a real database,
 * then publish the ones you want from /admin.
 *
 * ⚠ The target server writes to whatever MONGODB_URI it was started with.
 *   Point --url at a server running against a SAMPLE database, never production.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SAMPLES = path.join(ROOT, "scripts", "sample-blogs");

const arg = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
};
const BASE = arg("url");
const KEY = arg("key") ?? process.env.BLOG_API_KEY;
const HIDDEN = process.argv.includes("--hidden");
if (!BASE || !KEY) {
  console.error("Usage: node scripts/seed-sample-blogs.mjs --url <server> --key <BLOG_API_KEY>");
  process.exit(1);
}

/** Illustrations from /public uploaded through the image API (shows the upload path). */
const IMAGES = ["computer", "satellite", "asteroid", "planet"];

/** Created in this order (oldest → newest); the last public one becomes the homepage announcement. */
const POSTS = [
  {
    slug: "sample-why-is-it-called-a-bug",
    file: "footnote-why-is-it-called-a-bug.yaml",
    meta: { category: "footnotes", tags: "History · Trivia", readTime: "2 min read", date: "Sep 2026" },
  },
  {
    slug: "sample-field-notes",
    file: "minimal-field-notes.yaml",
    meta: { readTime: "3 min read" }, // no category, tags or date → "Uncategorized", sparse metadata
  },
  {
    slug: "sample-the-hidden-cost-of-convenience",
    file: "deep-currents-cost-of-convenience.yaml",
    meta: {
      category: "deep-currents",
      tags: "Essay · Society · Tech",
      readTime: "6 min read",
      date: "Oct 2026",
      seoTitle: "The Hidden Cost of Convenience — an essay",
      seoDescription: "What one-click everything quietly costs us, and how to choose friction on purpose.",
      ogImage: "https://res.cloudinary.com/dqlcat7kj/image/upload/v1773778231/eleve_uyv0qb.jpg", // PNG/JPEG/GIF only — WebP falls back to the generated card
    },
  },
  ...[
    ["sample-bits-and-bytes", "series-1-bits-and-bytes.yaml"],
    ["sample-packets", "series-2-packets.yaml"],
    ["sample-protocols", "series-3-protocols.yaml"],
  ].map(([slug, file]) => ({
    slug,
    file,
    meta: {
      category: "anatomy", // ignored for grouping: series membership wins
      seriesSlug: "how-computers-talk",
      seriesDescription: "A three-part, plain-English tour of how machines exchange information.",
      tags: "Networking · Basics",
      readTime: "4 min read",
      date: "Oct 2026",
    },
  })),
  {
    slug: "sample-why-software-breaks",
    file: "translated-why-software-breaks.en.yaml",
    translations: { yamlHindi: "translated-why-software-breaks.hi.yaml", yamlHinglish: "translated-why-software-breaks.hinglish.yaml" },
    meta: { category: "people", tags: "Engineering · Culture", readTime: "4 min read", date: "Nov 2026" },
  },
  {
    slug: "sample-unpublished-draft",
    file: "hidden-draft.yaml",
    meta: { readTime: "1 min read" },
    active: false,
  },
  {
    slug: "sample-anatomy-of-a-web-request",
    file: "anatomy-of-a-web-request.yaml",
    meta: {
      category: "anatomy",
      tags: "Networking · Web · Explainer",
      readTime: "9 min read",
      date: "Nov 2026",
      seoTitle: "The Anatomy of a Web Request, explained",
      seoDescription: "DNS, TLS and HTTP in plain English: what happens between pressing Enter and seeing a page.",
    },
  },
];

const headers = { "x-api-key": KEY };
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

async function uploadImages() {
  const urls = {};
  for (const name of IMAGES) {
    const bytes = await readFile(path.join(ROOT, "public", `${name}.webp`));
    const body = new FormData();
    body.append("file", new Blob([bytes], { type: "image/webp" }), `${name}.webp`);
    const res = await fetch(`${BASE}/api/blog/upload`, { method: "POST", headers, body });
    const data = await res.json();
    if (!res.ok) throw new Error(`Upload ${name} failed: ${res.status} ${data.error}`);
    urls[name] = data.url;
  }
  return urls;
}

const fill = (yaml, urls) =>
  yaml.replace(/\{\{img:(\w+)\}\}/g, (_, name) => {
    if (!urls[name]) throw new Error(`Unknown image placeholder: ${name}`);
    return urls[name];
  });

async function save(body) {
  const send = (b) =>
    fetch(`${BASE}/api/blog`, { method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify(b) });
  let res = await send(body);
  if (res.status === 409) res = await send({ ...body, originalSlug: body.slug }); // already seeded → update
  const data = await res.json();
  if (!res.ok) throw new Error(`${body.slug}: ${res.status} ${data.error}${data.details ? ` — ${data.details}` : ""}`);
  return data.message;
}

const auth = await fetch(`${BASE}/api/blog/series`, { headers });
if (!auth.ok) {
  console.error(`Cannot use ${BASE}: ${auth.status === 401 ? "wrong API key" : `HTTP ${auth.status}`}`);
  process.exit(1);
}

console.log(`Seeding sample blogs into ${BASE}${HIDDEN ? " (all hidden)" : ""} …`);
const urls = await uploadImages();
console.log(`  uploaded ${Object.keys(urls).length} images`);

for (const post of POSTS) {
  const read = async (file) => fill(await readFile(path.join(SAMPLES, file), "utf8"), urls);
  const body = { slug: post.slug, yaml: await read(post.file), ...post.meta };
  for (const [field, file] of Object.entries(post.translations ?? {})) body[field] = await read(file);
  if (HIDDEN) body.active = false;
  else if (post.active !== undefined) body.active = post.active;
  console.log(`  ${await save(body)}: ${post.slug}${body.active === false ? " (hidden)" : ""}`);
  await pause(1100); // distinct createdAt → stable ordering
}
console.log(`Done. Open ${BASE}/blog`);
