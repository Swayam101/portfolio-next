"use client";

import { useEffect, type RefObject } from "react";
import { gsap } from "@/lib/gsap";

interface Options {
  /** Elements inside the container to animate (default: `[data-pop]`). */
  selector?: string;
  /** ScrollTrigger start (default: "top 78%"). */
  start?: string;
  stagger?: number;
}

/**
 * Sticker-style entrance: matching children drop in with a small tilt and an overshoot,
 * staggered, once the container scrolls into view.
 */
export function usePopIn(containerRef: RefObject<HTMLElement | null>, options: Options = {}) {
  const { selector = "[data-pop]", start = "top 85%", stagger = 0.06 } = options;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(selector);
      if (items.length === 0) return;
      gsap.from(items, {
        y: 40,
        opacity: 0,
        scale: 0.95,
        rotation: (i) => (i % 2 === 0 ? -3 : 3),
        duration: 0.6,
        ease: "power2.out",
        stagger,
        scrollTrigger: { trigger: container, start },
      });
    }, container);

    return () => ctx.revert();
  }, [containerRef, selector, start, stagger]);
}
