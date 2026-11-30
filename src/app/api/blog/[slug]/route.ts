import { NextRequest, NextResponse } from "next/server";
import { revalidateBlog } from "@/features/blog/revalidate";
import { checkApiKey } from "@/features/admin/apiAuth";
import { getRawPost, toAdminPost, togglePostActive } from "@/features/blog/db";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const authError = checkApiKey(req);
  if (authError) return authError;

  try {
    const doc = await getRawPost(slug);
    if (!doc) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    try {
      return NextResponse.json(toAdminPost(doc));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "YAML parse error";
      return NextResponse.json(
        { error: "Failed to parse stored YAML", details: message, slug },
        { status: 422 }
      );
    }
  } catch (error) {
    console.error(`[API /api/blog/${slug}] Error:`, error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const authError = checkApiKey(req);
  if (authError) return authError;

  try {
    const body = await req.json();
    const { active } = body;

    if (typeof active !== "boolean") {
      return NextResponse.json(
        { error: "Missing or invalid 'active' field (must be boolean)" },
        { status: 400 }
      );
    }

    const success = await togglePostActive(slug, active);
    if (!success) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    revalidateBlog(slug);

    return NextResponse.json({
      message: active ? "Post activated" : "Post deactivated",
      slug,
      active,
    });
  } catch (error) {
    console.error(`[API /api/blog/${slug}] PATCH error:`, error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
