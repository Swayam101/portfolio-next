import { buildLlmsTxt, loadLlmsPosts, markdownResponse } from "@/lib/seo/llms";

export const revalidate = 3600;

export async function GET() {
  return markdownResponse(buildLlmsTxt(await loadLlmsPosts()));
}
