import { NextRequest, NextResponse } from "next/server";
import { parseBlogYaml } from "@/features/blog/parseYaml";
import { checkApiKey } from "@/features/admin/apiAuth";
import { BLOG_CATEGORIES } from "@/features/blog/types";
import { listPostsForAdmin, upsertPost, SlugConflictError, type PostInput } from "@/features/blog/db";
import { revalidateBlog } from "@/features/blog/revalidate";

const VALID_CATEGORIES = BLOG_CATEGORIES.map((c) => c.slug);

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const authError = checkApiKey(req);
  if (authError) return authError;

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim() || undefined;
    const seriesFilter = searchParams.get("series")?.trim() || undefined;
    const categoryFilter = searchParams.get("category")?.trim() || undefined;
    const showAll = searchParams.get("all") === "true";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(
      200,
      Math.max(1, parseInt(searchParams.get("limit") || "20", 10))
    );

    if (
      categoryFilter &&
      !VALID_CATEGORIES.includes(categoryFilter as (typeof VALID_CATEGORIES)[number])
    ) {
      return NextResponse.json(
        { error: "Invalid category filter" },
        { status: 400 }
      );
    }

    const result = await listPostsForAdmin({
      search,
      seriesSlug: seriesFilter,
      category: categoryFilter,
      showAll,
      page,
      limit,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("[API /api/blog] Error listing posts:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const OPTIONAL_TEXT_FIELDS = [
  "yamlHindi",
  "yamlHinglish",
  "seriesSlug",
  "seriesDescription",
  "tags",
  "readTime",
  "date",
  "category",
  "seoTitle",
  "seoDescription",
  "ogImage",
] as const;

const bad = (error: string, details?: string, status = 400) =>
  NextResponse.json(details ? { error, details } : { error }, { status });

/**
 * Create or update a post.
 * Optional text fields: omitted → unchanged, "" → cleared. `active` (boolean) is optional.
 */
export async function POST(req: NextRequest) {
  const authError = checkApiKey(req);
  if (authError) return authError;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return bad("Request body must be JSON");
  }

  const { originalSlug, slug, yaml, active } = body;
  if (typeof slug !== "string" || !SLUG_PATTERN.test(slug)) {
    return bad("Invalid slug. Use lowercase letters, numbers and hyphens only (e.g. 'my-new-post').");
  }
  if (originalSlug !== undefined && typeof originalSlug !== "string") return bad("'originalSlug' must be a string");
  if (typeof yaml !== "string" || !yaml.trim()) return bad("Missing or invalid 'yaml' field");
  if (active !== undefined && typeof active !== "boolean") return bad("'active' must be a boolean");

  const input: PostInput = { yaml, active: active as boolean | undefined };
  for (const key of OPTIONAL_TEXT_FIELDS) {
    const value = body[key];
    if (value === undefined || value === null) continue;
    if (typeof value !== "string") return bad(`'${key}' must be a string`);
    input[key] = value;
  }

  if (input.category && !VALID_CATEGORIES.includes(input.category as (typeof VALID_CATEGORIES)[number])) {
    return bad("Invalid category. Must be one of: " + VALID_CATEGORIES.join(", "));
  }
  if (input.seriesSlug && !SLUG_PATTERN.test(input.seriesSlug.trim())) {
    return bad("Invalid series slug. Use lowercase letters, numbers and hyphens only.");
  }

  for (const [label, source] of [["English", yaml], ["Hindi", input.yamlHindi], ["Hinglish", input.yamlHinglish]] as const) {
    if (!source?.trim()) continue;
    try {
      parseBlogYaml(source);
    } catch (err) {
      return bad(`Invalid ${label} YAML`, err instanceof Error ? err.message : "Unknown validation error");
    }
  }

  try {
    const result = await upsertPost(originalSlug || undefined, slug, input);
    revalidateBlog(slug, originalSlug as string | undefined);
    return NextResponse.json(
      { message: result.created ? "Post created" : "Post updated", slug: result.slug },
      { status: result.created ? 201 : 200 }
    );
  } catch (error) {
    if (error instanceof SlugConflictError) return bad(error.message, undefined, 409);
    console.error("[API /api/blog] Error saving blog post:", error);
    return bad("Internal Server Error", undefined, 500);
  }
}
