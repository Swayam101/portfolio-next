import { cache } from "react";
import { dbConnect } from "@/lib/db/connect";
import { YamlBlogPostModel } from "./models";
import { hasRealImageSrc, parseBlogYaml } from "./parseYaml";
import type {
  BlogCatalog,
  BlogPost,
  BlogCategoryGroup,
  BlogPostWithSlug,
  BlogSeriesGroup,
  YamlBlogPost,
} from "./types";
import { BLOG_CATEGORIES } from "./types";

/** Fields read for every post query. `RAW_FIELDS` adds the admin-only ones. */
const POST_FIELD_LIST = [
  "slug", "yaml", "yamlHindi", "yamlHinglish", "seriesSlug", "seriesDescription", "createdAt", "updatedAt",
  "tags", "readTime", "date", "category", "seoTitle", "seoDescription", "ogImage",
] as const;
const POST_FIELDS = POST_FIELD_LIST.join(" ");
const RAW_FIELDS = `${POST_FIELDS} active`;

type LeanDoc = Pick<YamlBlogPost, (typeof POST_FIELD_LIST)[number]>;

/** Parses an optional translation; a broken translation is dropped rather than failing the post. */
function parseOptional(raw?: string) {
  if (!raw?.trim()) return undefined;
  try {
    return parseBlogYaml(raw);
  } catch {
    return undefined;
  }
}

function docToPost(doc: LeanDoc): BlogPostWithSlug | null {
  try {
    const post = parseBlogYaml(doc.yaml);
    const parsedHindi = parseOptional(doc.yamlHindi);
    const parsedHinglish = parseOptional(doc.yamlHinglish);

    return {
      ...post,
      slug: doc.slug,
      seriesSlug: doc.seriesSlug || undefined,
      seriesDescription: doc.seriesDescription || undefined,
      parsedHindi,
      parsedHinglish,
      tags: doc.tags,
      readTime: doc.readTime,
      date: doc.date,
      category: doc.category as BlogPostWithSlug["category"],
      seoTitle: doc.seoTitle,
      seoDescription: doc.seoDescription,
      ogImage: doc.ogImage,
      publishedAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : undefined,
      updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : undefined,
    };
  } catch {
    return null;
  }
}

/** List views only need the card fields — never ship full post bodies to the client. */
function summarize(post: BlogPostWithSlug): BlogPostWithSlug {
  return { ...post, SECTIONS: [], SIDEBAR_TOC: [], CLOSING_QUOTE: "", parsedHindi: undefined, parsedHinglish: undefined };
}

/** Removes unfinished images (no real SRC) so their drafts/prompts never reach readers. */
function withoutUnpublished(post: BlogPost): BlogPost {
  return {
    ...post,
    SECTIONS: post.SECTIONS.map(({ SECTION }) => ({
      SECTION: { ...SECTION, COMPONENTS: SECTION.COMPONENTS.filter((c) => c.type !== "IMAGE" || hasRealImageSrc(c.SRC)) },
    })),
  };
}

function toPublicPost(post: BlogPostWithSlug): BlogPostWithSlug {
  return {
    ...post,
    ...withoutUnpublished(post),
    parsedHindi: post.parsedHindi && withoutUnpublished(post.parsedHindi),
    parsedHinglish: post.parsedHinglish && withoutUnpublished(post.parsedHinglish),
  };
}

function buildCatalog(docs: LeanDoc[]): BlogCatalog {
  const time = (p: BlogPostWithSlug) => (p.publishedAt ? Date.parse(p.publishedAt) : 0);
  /** Series read in order (oldest first); everything else shows newest first. */
  const oldestFirst = (posts: BlogPostWithSlug[]) => [...posts].sort((a, b) => time(a) - time(b));
  const newestFirst = (posts: BlogPostWithSlug[]) => [...posts].sort((a, b) => time(b) - time(a));

  const seriesMap = new Map<string, BlogSeriesGroup>();
  const categoryMap = new Map<string, BlogCategoryGroup>();
  const uncategorized: BlogPostWithSlug[] = [];

  for (const doc of docs) {
    const parsed = docToPost(doc);
    if (!parsed) continue;
    const post = summarize(parsed);

    const seriesSlug = post.seriesSlug?.trim();
    if (seriesSlug) {
      const group = seriesMap.get(seriesSlug);
      if (group) {
        group.posts.push(post);
        if (!group.seriesDescription && post.seriesDescription) {
          group.seriesDescription = post.seriesDescription;
        }
      } else {
        seriesMap.set(seriesSlug, {
          seriesSlug,
          seriesDescription: post.seriesDescription ?? "",
          posts: [post],
        });
      }
    } else if (post.category) {
      const group = categoryMap.get(post.category);
      if (group) {
        group.posts.push(post);
      } else {
        const meta = BLOG_CATEGORIES.find((c) => c.slug === post.category);
        categoryMap.set(post.category, {
          category: post.category,
          label: meta?.label ?? post.category,
          posts: [post],
        });
      }
    } else {
      uncategorized.push(post);
    }
  }

  return {
    series: Array.from(seriesMap.values()).map((g) => ({ ...g, posts: oldestFirst(g.posts) })),
    categories: Array.from(categoryMap.values()).map((g) => ({ ...g, posts: newestFirst(g.posts) })),
    standalone: newestFirst(uncategorized),
  };
}

// ─── Public Queries ────────────────────────────────────────

export async function getPostSlugs(): Promise<string[]> {
  await dbConnect();
  const docs = await YamlBlogPostModel.find({ active: true }, { slug: 1 }).lean();
  return docs.map((d) => d.slug);
}

/** Cached per request, so metadata, OG image and page share one query. */
export const getPostBySlug = cache(async (slug: string): Promise<BlogPostWithSlug | null> => {
  await dbConnect();
  const realSlug = slug.replace(/\.yaml$/, "");
  const doc = await YamlBlogPostModel.findOne({ slug: realSlug, active: true }, POST_FIELDS).lean<LeanDoc>();
  const post = doc ? docToPost(doc) : null;
  return post && toPublicPost(post);
});

/** Active post slugs with their last-modified time — for the sitemap. */
export async function getSitemapPosts(): Promise<{ slug: string; updatedAt: Date }[]> {
  await dbConnect();
  const docs = await YamlBlogPostModel.find({ active: true }, { slug: 1, updatedAt: 1 }).lean<{ slug: string; updatedAt: Date }[]>();
  return docs.map((d) => ({ slug: d.slug, updatedAt: d.updatedAt }));
}

/** Newest active post, or null when there are none. */
export async function getLatestPost(): Promise<BlogPostWithSlug | null> {
  await dbConnect();
  const doc = await YamlBlogPostModel.findOne({ active: true }, POST_FIELDS)
    .sort({ createdAt: -1 })
    .lean<LeanDoc>();
  return doc ? docToPost(doc) : null;
}

export async function getPostsCatalog(): Promise<BlogCatalog> {
  await dbConnect();
  const docs = await YamlBlogPostModel.find({ active: true }, POST_FIELDS)
    .sort({ createdAt: -1 })
    .lean();
  return buildCatalog(docs);
}

export async function getPostsBySeriesSlug(
  seriesSlug: string
): Promise<BlogSeriesGroup | null> {
  await dbConnect();
  const docs = await YamlBlogPostModel.find(
    { seriesSlug, active: true },
    POST_FIELDS
  )
    .sort({ createdAt: 1 })
    .lean();

  if (docs.length === 0) return null;

  const posts = docs
    .map(docToPost)
    .filter((p): p is BlogPostWithSlug => p !== null)
    .map(summarize);
  if (posts.length === 0) return null;

  return {
    seriesSlug,
    seriesDescription:
      posts.find((p) => p.seriesDescription)?.seriesDescription ?? "",
    posts,
  };
}

// ─── Admin Queries ─────────────────────────────────────────

export interface AdminListParams {
  search?: string;
  seriesSlug?: string;
  category?: string;
  showAll?: boolean;
  page?: number;
  limit?: number;
}

export interface AdminListResult {
  total: number;
  page: number;
  limit: number;
  series: BlogSeriesGroup[];
  categories: BlogCategoryGroup[];
  standalone: BlogPostWithSlug[];
}

export async function listPostsForAdmin(
  params: AdminListParams
): Promise<AdminListResult> {
  await dbConnect();

  const { search, seriesSlug, category, showAll, page = 1, limit = 20 } = params;

  const match: Record<string, unknown> = {};
  if (!showAll) match.active = true;
  if (seriesSlug) match.seriesSlug = seriesSlug;
  if (category) match.category = category;

  const docs = await YamlBlogPostModel.find(match, POST_FIELDS)
    .sort({ createdAt: -1 })
    .lean();

  let parsed = docs
    .map((doc) => ({ doc, post: docToPost(doc) }))
    .filter(
      (entry): entry is { doc: LeanDoc; post: BlogPostWithSlug } =>
        entry.post !== null
    );

  if (search) {
    const q = search.toLowerCase();
    parsed = parsed.filter(
      ({ post }) =>
        post.BLOG_TITLE.toLowerCase().includes(q) ||
        (post.tags ?? "").toLowerCase().includes(q) ||
        post.SUBTITLE.toLowerCase().includes(q)
    );
  }

  const total = parsed.length;
  const start = (page - 1) * limit;
  const pageDocs = parsed.slice(start, start + limit).map((e) => e.doc);

  const catalog = buildCatalog(pageDocs);
  return { total, page, limit, ...catalog };
}

/** Thrown when saving would overwrite a different post that already uses the slug. */
export class SlugConflictError extends Error {}

/** Fields written by `upsertPost`. `""` clears an optional field; `undefined` leaves it untouched. */
export interface PostInput {
  yaml: string;
  yamlHindi?: string;
  yamlHinglish?: string;
  seriesSlug?: string;
  seriesDescription?: string;
  tags?: string;
  readTime?: string;
  date?: string;
  category?: string;
  seoTitle?: string;
  seoDescription?: string;
  ogImage?: string;
  active?: boolean;
}

/**
 * Creates or updates a post.
 * - `originalSlug` set → update that post (renaming it to `slug` if different).
 * - `originalSlug` unset → create; fails if `slug` is taken.
 * Throws `SlugConflictError` instead of silently overwriting another post.
 */
export async function upsertPost(
  originalSlug: string | undefined,
  slug: string,
  input: PostInput
): Promise<{ slug: string; created: boolean }> {
  await dbConnect();

  const renaming = !!originalSlug && originalSlug !== slug;
  if (!originalSlug || renaming) {
    const taken = await YamlBlogPostModel.exists({ slug });
    if (taken) throw new SlugConflictError(`The slug "${slug}" is already used by another post.`);
  }

  const set: Record<string, unknown> = { slug };
  const unset: Record<string, ""> = {};
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined) continue;
    if (typeof value === "string" && value.trim() === "" && key !== "yaml") unset[key] = "";
    else set[key] = typeof value === "string" && !key.startsWith("yaml") ? value.trim() : value;
  }

  const update: Record<string, unknown> = { $set: set };
  if (Object.keys(unset).length) update.$unset = unset;
  if (set.active === undefined) update.$setOnInsert = { active: true };

  if (originalSlug) {
    const doc = await YamlBlogPostModel.findOneAndUpdate({ slug: originalSlug }, update, { returnDocument: "after" });
    if (doc) return { slug: doc.slug, created: false };
    // The original was deleted meanwhile — fall through and create it.
  }
  try {
    const doc = await YamlBlogPostModel.findOneAndUpdate({ slug }, update, { upsert: true, returnDocument: "after" });
    return { slug: doc.slug, created: true };
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      throw new SlugConflictError(`The slug "${slug}" is already used by another post.`);
    }
    throw error;
  }
}

export async function togglePostActive(
  slug: string,
  active: boolean
): Promise<boolean> {
  await dbConnect();
  const doc = await YamlBlogPostModel.findOneAndUpdate(
    { slug },
    { active },
    { returnDocument: "after" }
  );
  return !!doc;
}

/** Raw stored document (any `active` state) — for the admin editor. */
export async function getRawPost(slug: string): Promise<YamlBlogPost | null> {
  await dbConnect();
  return YamlBlogPostModel.findOne({ slug }).select(RAW_FIELDS).lean<YamlBlogPost>();
}

/**
 * Parsed post plus its `active` flag — for the admin API.
 * Throws if the stored English YAML cannot be parsed.
 */
export function toAdminPost(doc: YamlBlogPost): BlogPostWithSlug & { active: boolean } {
  parseBlogYaml(doc.yaml); // surface the parse error to the caller
  return { ...docToPost(doc)!, active: doc.active };
}

export interface SeriesSummary {
  seriesSlug: string;
  seriesDescription: string;
  postCount: number;
  unparseableCount: number;
  posts: { slug: string; BLOG_TITLE: string }[];
}

/** All series of active posts, newest series first, posts oldest first. */
export async function listSeriesSummaries(): Promise<SeriesSummary[]> {
  await dbConnect();
  const docs = await YamlBlogPostModel.find(
    { active: true, seriesSlug: { $exists: true, $ne: "" } },
    "slug yaml seriesSlug seriesDescription createdAt"
  )
    .sort({ createdAt: 1 })
    .lean();

  const groups = new Map<string, SeriesSummary>();
  const newest = new Map<string, number>();
  for (const doc of docs) {
    const key = doc.seriesSlug!;
    const group =
      groups.get(key) ??
      groups
        .set(key, {
          seriesSlug: key,
          seriesDescription: doc.seriesDescription || "",
          postCount: 0,
          unparseableCount: 0,
          posts: [],
        })
        .get(key)!;
    if (!group.seriesDescription && doc.seriesDescription) {
      group.seriesDescription = doc.seriesDescription;
    }
    try {
      group.posts.push({ slug: doc.slug, BLOG_TITLE: parseBlogYaml(doc.yaml).BLOG_TITLE });
      group.postCount++;
      newest.set(key, Math.max(newest.get(key) ?? 0, new Date(doc.createdAt).getTime()));
    } catch {
      group.unparseableCount++;
    }
  }

  return Array.from(groups.values()).sort(
    (a, b) => (newest.get(b.seriesSlug) ?? 0) - (newest.get(a.seriesSlug) ?? 0)
  );
}
