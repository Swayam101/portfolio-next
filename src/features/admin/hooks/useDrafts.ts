"use client";

import { useCallback, useState } from "react";
import type { EditorForm, LocalDraft } from "@/features/admin/types";

const STORAGE_KEY = "swayam_blog_drafts";

function readDrafts(): LocalDraft[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function writeDrafts(drafts: LocalDraft[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
  } catch (e) {
    console.error("Failed to save drafts", e);
  }
}

/** Local (browser-only) drafts, kept in localStorage. */
export function useDrafts() {
  const [drafts, setDrafts] = useState<LocalDraft[]>(readDrafts);

  const saveDraft = useCallback((id: string, form: EditorForm) => {
    const title = form.yaml.match(/^BLOG_TITLE:\s*"?([^"\n]*)"?/)?.[1] || form.slug || "Untitled Draft";
    const draft: LocalDraft = { ...form, id, title, updatedAt: Date.now() };
    setDrafts((prev) => {
      const next = prev.some((d) => d.id === id)
        ? prev.map((d) => (d.id === id ? draft : d))
        : [draft, ...prev];
      writeDrafts(next);
      return next;
    });
  }, []);

  const deleteDraft = useCallback((id: string) => {
    setDrafts((prev) => {
      const next = prev.filter((d) => d.id !== id);
      writeDrafts(next);
      return next;
    });
  }, []);

  return { drafts, saveDraft, deleteDraft };
}
