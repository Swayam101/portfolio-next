import type { ImageAspect, ImagePlacement } from "@/features/blog/types";

export interface Post {
  slug: string;
  BLOG_TITLE: string;
  KICKER: string;
  SUBTITLE: string;
  tags?: string;
  readTime?: string;
  date?: string;
  category?: string;
  seriesSlug?: string;
  active: boolean;
}

export interface Series {
  seriesSlug: string;
  seriesDescription: string;
  postCount: number;
  unparseableCount: number;
  posts: { slug: string; BLOG_TITLE: string }[];
}

export interface RawPost {
  slug: string;
  yaml: string;
  yamlHindi?: string;
  yamlHinglish?: string;
  seriesSlug?: string;
  seriesDescription?: string;
  active: boolean;
  tags?: string;
  readTime?: string;
  date?: string;
  category?: string;
  seoTitle?: string;
  seoDescription?: string;
  ogImage?: string;
  createdAt: string;
  updatedAt: string;
}

export type View = "dashboard" | "editor" | "series";

/** Everything the editor edits; saved to the API on publish and to localStorage as a draft. */
export interface EditorForm {
  rawContent: string;
  yaml: string;
  yamlHindi: string;
  yamlHinglish: string;
  slug: string;
  seriesSlug: string;
  seriesDescription: string;
  active: boolean;
  tags: string;
  readTime: string;
  date: string;
  category: string;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
}

export interface LocalDraft extends EditorForm {
  id: string;
  /** Display title for the dashboard. */
  title: string;
  /** Epoch ms. */
  updatedAt: number;
}

export interface Toast {
  message: string;
  type: "success" | "error";
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  details?: string;
  /** Non-blocking issues, e.g. images without a SRC. */
  warnings?: string[];
}

export interface AdminImage {
  figureNum: number;
  sectionNum: string;
  sectionTitle: string;
  TITLE: string;
  DESCRIPTION: string;
  ASPECT: ImageAspect;
  PLACEMENT: ImagePlacement;
  SRC: string;
}
