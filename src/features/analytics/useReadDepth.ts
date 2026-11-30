"use client";

import { useEffect, type RefObject } from "react";
import { trackReadDepth } from "./track";

const THRESHOLDS = [25, 50, 75, 100];

/** Reports how far through the article (the referenced element) the reader got — each threshold once. */
export function useReadDepth(articleRef: RefObject<HTMLElement | null>, slug: string) {
  useEffect(() => {
    const el = articleRef.current;
    if (!el) return;
    const reached = new Set<number>();
    let frame = 0;

    const measure = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      if (rect.height <= 0) return;
      // Share of the article whose top has scrolled above the bottom of the viewport.
      const percent = Math.min(100, Math.max(0, ((window.innerHeight - rect.top) / rect.height) * 100));
      for (const t of THRESHOLDS) {
        if (percent >= t && !reached.has(t)) {
          reached.add(t);
          trackReadDepth(slug, t);
        }
      }
      if (reached.size === THRESHOLDS.length) window.removeEventListener("scroll", onScroll);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [articleRef, slug]);
}
