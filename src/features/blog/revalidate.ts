import { revalidatePath } from "next/cache";

/** Refresh every cached page a post change can affect. */
export function revalidateBlog(...slugs: (string | undefined)[]) {
  revalidatePath("/"); // homepage announcement tape shows the latest post
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  for (const path of ["/llms.txt", "/llms-full.txt", "/index.md"]) revalidatePath(path); // AI-crawler summaries list posts
  for (const slug of new Set(slugs.filter(Boolean))) revalidatePath(`/blog/${slug}`);
}
