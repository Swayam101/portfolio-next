"use client";

import Link from "next/link";
import type { Announcement } from "@/data/announcement";
import { trackAnnouncementClick } from "@/features/analytics/track";

/**
 * Crossed "caution tape" banner laid over the seam between the hero and About.
 * It peeks in at the bottom of the first screen, so the latest news is seen without hijacking the hero.
 */
export function AnnouncementTape({ announcement }: { announcement: Announcement }) {
  const { kicker, title, href, cta = "Read it" } = announcement;
  const external = /^https?:\/\//.test(href);
  const item = (
    <span className="flex items-center gap-6 pr-6 shrink-0">
      <span className="text-[var(--pale-sky)]">{title}</span>
      <span className="text-[var(--pacific-blue)]">✦</span>
    </span>
  );
  const content = (
    <>
      {/* Badge */}
      <span className="shrink-0 flex items-center gap-2 rounded-full bg-[var(--pale-sky)] text-[var(--yale-blue)] border-2 border-[var(--yale-blue)] px-3 py-1 sn-pro font-bold tracking-[0.12em] text-sm sm:text-base uppercase">
        <span className="w-2 h-2 rounded-full bg-emerald-500 anim-blink" />
        {kicker}
      </span>

      {/* Scrolling headline */}
      <span className="relative flex-1 min-w-0 overflow-hidden" aria-label={title}>
        <span
          aria-hidden
          className="anim-marquee flex w-max text-lg sm:text-2xl font-bold whitespace-nowrap"
          style={{ ["--marquee-duration" as string]: "26s" }}
        >
          {[0, 1].map((half) => (
            <span key={half} className="flex">
              {item}
              {item}
              {item}
            </span>
          ))}
        </span>
      </span>

      {/* Call to action */}
      <span className="chunky-btn chunky-btn--light shrink-0 px-3 sm:px-5 py-1.5 text-sm sm:text-lg !shadow-[0_4px_0_var(--pacific-blue)]">
        <span className="hidden sm:inline">{cta}</span>
        <span aria-hidden>→</span>
      </span>
    </>
  );

  const className =
    "anim-marquee-pause flex items-center gap-3 sm:gap-5 px-4 sm:px-10 py-2.5 sm:py-3 no-underline";
  const onClick = () => trackAnnouncementClick(title, href);

  return (
    <aside aria-label="Announcement" className="relative z-30 -mt-9 sm:-mt-11 -mb-9 sm:-mb-11 pointer-events-none">
      {/* Back tape */}
      <div
        aria-hidden
        className="absolute inset-x-[-5%] top-1/2 h-10 sm:h-12 -translate-y-1/2 rotate-[2deg] bg-[var(--pacific-blue)] border-y-[2.5px] border-[var(--yale-blue)]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-45deg, transparent 0 18px, rgba(var(--yale-blue-rgb), 0.25) 18px 36px)",
        }}
      />
      {/* Front tape */}
      <div className="relative -mx-[5%] -rotate-[2deg] bg-[var(--yale-blue)] border-y-[2.5px] border-[var(--pale-sky)] shadow-[0_8px_0_rgba(var(--yale-blue-rgb),0.25)] pointer-events-auto">
        <div className="mx-[5%]">
          {external ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick}>
              {content}
            </a>
          ) : (
            <Link href={href} className={className} onClick={onClick}>
              {content}
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}
