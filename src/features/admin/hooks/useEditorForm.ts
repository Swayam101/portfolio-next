"use client";

import { useCallback, useState } from "react";
import { EMPTY_YAML } from "@/features/admin/constants";
import type { EditorForm, RawPost } from "@/features/admin/types";

export const EMPTY_FORM: EditorForm = {
  rawContent: "",
  yaml: EMPTY_YAML,
  yamlHindi: "",
  yamlHinglish: "",
  slug: "",
  seriesSlug: "",
  seriesDescription: "",
  active: true,
  tags: "",
  readTime: "",
  date: "",
  category: "",
  seoTitle: "",
  seoDescription: "",
  ogImage: "",
};

/** Editor form state built from a stored post. */
export function formFromPost(post: RawPost): EditorForm {
  return {
    ...EMPTY_FORM,
    yaml: post.yaml,
    yamlHindi: post.yamlHindi || "",
    yamlHinglish: post.yamlHinglish || "",
    slug: post.slug,
    seriesSlug: post.seriesSlug || "",
    seriesDescription: post.seriesDescription || "",
    active: post.active,
    tags: post.tags || "",
    readTime: post.readTime || "",
    date: post.date || "",
    category: post.category || "",
    seoTitle: post.seoTitle || "",
    seoDescription: post.seoDescription || "",
    ogImage: post.ogImage || "",
  };
}

/**
 * Request body for `POST /api/blog`. Every field is sent: an empty string tells the API
 * to clear it (e.g. removing a post from a series or deleting its tags).
 */
export function formToSaveBody(form: EditorForm, originalSlug: string | null) {
  const body: Partial<EditorForm> & { originalSlug?: string } = { ...form, slug: form.slug.trim() };
  delete body.rawContent; // local scratch text, never stored
  if (originalSlug) body.originalSlug = originalSlug;
  return body;
}

export function useEditorForm() {
  const [form, setForm] = useState<EditorForm>(EMPTY_FORM);

  const setField = useCallback(
    <K extends keyof EditorForm>(key: K, value: EditorForm[K]) =>
      setForm((prev) => ({ ...prev, [key]: value })),
    []
  );

  return { form, setForm, setField };
}
