"use client";

import { useTrackViewItem } from "@/features/analytics/useTrackViewItem";

interface Props {
  slug: string;
  title: string;
  category: "project" | "blog_post";
  listName?: string;
}

/** Renders nothing; records a view of a project or blog post on mount. */
export function PageViewTracker({ slug, title, category, listName }: Props) {
  useTrackViewItem(slug, title, category, listName);
  return null;
}
