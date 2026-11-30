"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

interface Props {
  /** Small pill above the title, e.g. "01 · About me". */
  eyebrow: string;
  /** Title words before the highlighted part. */
  lead: string;
  /** Highlighted (two-tone + squiggle underline) part. */
  highlight: string;
  /** Optional words after the highlight. */
  tail?: string;
  /** "light" = on a light background, "dark" = on yale-blue. */
  tone?: "light" | "dark";
  align?: "left" | "center";
  as?: "h1" | "h2";
  /** "lg" for full-width headings, "md" for titles in a narrow column. */
  size?: "lg" | "md";
  className?: string;
}

/** Hand-lettered section heading: words pop in, then the squiggle under the highlight draws itself. */
export function SectionTitle({
  eyebrow,
  lead,
  highlight,
  tail,
  tone = "light",
  align = "left",
  as: Tag = "h2",
  size = "lg",
  className = "",
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const squiggle = root.querySelector<SVGPathElement>("[data-squiggle]");
      const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: "top 82%" } });
      tl.from("[data-eyebrow]", { y: 16, opacity: 0, duration: 0.4, ease: "power2.out" })
        .from(
          "[data-word]",
          {
            yPercent: 90,
            opacity: 0,
            rotation: (i) => (i % 2 ? 8 : -8),
            duration: 0.6,
            ease: "back.out(2)",
            stagger: 0.07,
          },
          "-=0.15"
        );
      if (squiggle) {
        const len = squiggle.getTotalLength();
        gsap.set(squiggle, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(squiggle, { strokeDashoffset: 0, duration: 0.6, ease: "power2.inOut" }, "-=0.2");
      }
    }, root);
    return () => ctx.revert();
  }, []);

  const main = tone === "light" ? "var(--yale-blue)" : "var(--pale-sky)";
  const accent = tone === "light" ? "var(--fresh-sky)" : "var(--pacific-blue)";
  const words = (text?: string) =>
    text
      ? text.split(" ").map((w, i) => (
          <span key={`${w}-${i}`} data-word className="inline-block mr-[0.25em]">
            {w}
          </span>
        ))
      : null;

  return (
    <div
      ref={rootRef}
      className={`flex flex-col gap-6 ${align === "center" ? "items-center text-center" : "items-start text-left"} ${className}`}
    >
      <span data-eyebrow className="eyebrow" style={{ color: accent }}>
        <span className="w-2 h-2 rounded-full anim-blink" style={{ background: accent }} />
        {eyebrow}
      </span>
      <Tag
        className="font-bold leading-[0.95] tracking-[0.01em] m-0 pt-[0.12em]"
        style={{ color: main, fontSize: size === "lg" ? "clamp(2.4rem, 7.5vw, 5.4rem)" : "clamp(2.4rem, 4.6vw, 4rem)" }}
      >
        {words(lead)}
        <span className="relative inline-block" style={{ color: accent }}>
          {words(highlight)}
          <svg
            aria-hidden
            className="absolute left-0 -bottom-2 w-full h-[0.3em] overflow-visible"
            viewBox="0 0 200 12"
            preserveAspectRatio="none"
          >
            <path
              data-squiggle
              d="M2 7c18-8 30 6 48 0s30-8 48 0 30 8 48 0 30-8 52 0"
              fill="none"
              stroke={accent}
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </span>
        {tail && " "}
        {words(tail)}
      </Tag>
    </div>
  );
}
