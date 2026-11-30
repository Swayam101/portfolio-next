import { buildLlmsFull, loadLlmsPosts, markdownResponse } from "@/lib/seo/llms";

export const revalidate = 3600;

export async function GET() {
  return markdownResponse(buildLlmsFull(await loadLlmsPosts()));
}
