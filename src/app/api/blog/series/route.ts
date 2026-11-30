import { NextRequest, NextResponse } from "next/server";
import { checkApiKey } from "@/features/admin/apiAuth";
import { listSeriesSummaries } from "@/features/blog/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const authError = checkApiKey(req);
  if (authError) return authError;

  try {
    const seriesSlug = new URL(req.url).searchParams.get("series")?.trim();
    const all = await listSeriesSummaries();
    const series = seriesSlug ? all.filter((s) => s.seriesSlug === seriesSlug) : all;
    return NextResponse.json({ series });
  } catch (error) {
    console.error("[API /api/blog/series] Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
