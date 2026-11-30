import { PINNED_ANNOUNCEMENT, SHOW_ANNOUNCEMENT, type Announcement } from "@/data/announcement";

/**
 * Homepage announcement: the pinned one from `data/announcement.ts`, otherwise the newest blog post.
 * Never throws — if the database is unavailable the tape is simply hidden.
 */
export async function getAnnouncement(): Promise<Announcement | null> {
  if (!SHOW_ANNOUNCEMENT) return null;
  if (PINNED_ANNOUNCEMENT) return PINNED_ANNOUNCEMENT;
  try {
    // Imported lazily: the DB module throws at import time when MONGODB_URI is missing.
    const { getLatestPost } = await import("@/features/blog/db");
    const post = await getLatestPost();
    return post
      ? { kicker: "Fresh on the blog", title: post.BLOG_TITLE, href: `/blog/${post.slug}`, cta: "Read it" }
      : null;
  } catch (error) {
    console.error("[announcement] Could not load latest post:", error);
    return null;
  }
}
