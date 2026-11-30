import React from "react";
import Link from "next/link";
import { SITE } from "@/config/site";

interface Props {
  tags?: string;
  actions?: React.ReactNode;
}

export function BlogMasthead({ tags, actions }: Props) {
  return (
    <div
      className="bg-[var(--ink)] border-b-[3px] border-[var(--teal)]"
      style={{ fontFamily: "'JetBrains Mono', monospace" }}
    >
      {/* Nav row */}
      <div className="flex items-center justify-between px-5 sm:px-8 lg:px-14 py-3 border-b border-[rgba(var(--teal-rgb),0.2)]">
        <Link
          href="/"
          className="font-mono text-[11px] tracking-[0.22em] uppercase text-[var(--teal-light)] no-underline hover:text-white transition-colors duration-150"
        >
          ← {SITE.domain}
        </Link>

        {actions ? (
          /* When actions are passed, render them here (position: relative on parent handles the alignment) */
          <div style={{ position: "relative" }}>{actions}</div>
        ) : (
          /* Otherwise show the fallback navigation link */
          <Link
            href="/blog"
            className="font-mono text-[11px] tracking-[0.22em] uppercase text-[var(--teal)] no-underline hover:text-[var(--teal-light)] transition-colors duration-150"
          >
            All Posts
          </Link>
        )}
      </div>

      {/* Kicker strip — topic labels, shown in full on desktop */}
      <div className="text-center px-5 py-[10px] font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--teal)]">
        <span className={tags ? "hidden sm:inline" : ""}>
          Technology &amp; Computing
          {tags && <>&nbsp;·&nbsp; </>}
        </span>
        {tags}
      </div>
    </div>
  );
}
