import Link from "next/link";
import type { BlogPostWithSlug } from "@/features/blog/types";
import { BLOG_CATEGORIES } from "@/features/blog/types";

interface Props {
  post: BlogPostWithSlug;
  partLabel?: string;
  indexWatermark?: string;
}

function getCategoryLabel(slug?: string): string | null {
  if (!slug) return null;
  return BLOG_CATEGORIES.find((c) => c.slug === slug)?.label ?? null;
}

export function BlogPostListItem({ post, partLabel, indexWatermark }: Props) {
  const categoryLabel = getCategoryLabel(post.category);

  return (
    <article className="group py-9 sm:py-11 relative">
      {indexWatermark && (
        <span
          className="absolute right-0 top-7 font-serif font-black select-none pointer-events-none leading-none"
          style={{
            fontSize: "clamp(52px, 9vw, 88px)",
            color: "var(--mist-light)",
          }}
          aria-hidden
        >
          {indexWatermark}
        </span>
      )}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-3 font-mono text-[10px] tracking-[0.18em] uppercase text-[var(--slate-light)]">
        {partLabel && (
          <>
            <span className="text-[var(--teal)]">{partLabel}</span>
            {(categoryLabel || post.date || post.readTime) && <span aria-hidden>·</span>}
          </>
        )}
        {categoryLabel && (
          <>
            <span className="text-[var(--teal)]">{categoryLabel}</span>
            {(post.date || post.readTime) && <span aria-hidden>·</span>}
          </>
        )}
        {[post.date, post.readTime].filter(Boolean).map((meta, i) => (
          <span key={i} className="flex items-center gap-x-3">
            {i > 0 && <span aria-hidden>·</span>}
            {meta}
          </span>
        ))}
      </div>

      <Link href={`/blog/${post.slug}`} className="block no-underline">
        <h2
          className="font-serif font-bold text-[var(--ink)] leading-[1.15] mb-3 group-hover:text-[var(--teal-dark)] transition-colors duration-200 pr-12"
          style={{ fontSize: "clamp(20px, 3.5vw, 28px)" }}
        >
          {post.BLOG_TITLE}
        </h2>
      </Link>

      <p
        className="font-serif font-light italic text-[var(--slate)] leading-[1.7] mb-5 max-w-[560px]"
        style={{ fontSize: "clamp(14px, 2vw, 16px)" }}
      >
        {post.SUBTITLE}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(post.tags ?? "")
            .split("·")
            .map((t) => t.trim())
            .filter(Boolean)
            .map((tag) => (
              <span
                key={tag}
                className="font-mono text-[9px] tracking-[0.18em] uppercase px-2.5 py-1"
                style={{
                  color: "var(--teal-dark)",
                  background: "rgba(var(--teal-rgb),0.1)",
                  border: "1px solid rgba(var(--teal-rgb),0.28)",
                }}
              >
                {tag}
              </span>
            ))}
        </div>
        <Link
          href={`/blog/${post.slug}`}
          className="font-mono text-[10px] tracking-[0.2em] uppercase text-[var(--teal)] no-underline hover:text-[var(--ink)] transition-colors duration-150 shrink-0"
        >
          Read →
        </Link>
      </div>
    </article>
  );
}
