import Link from "next/link";
import { getPostsCatalog } from "@/features/blog/db";
import { BlogIndexContent } from "@/features/blog/components/BlogIndexContent";
import type { Metadata } from "next";
import { SITE, absoluteUrl } from "@/config/site";

export const metadata: Metadata = {
  title: "Blog — Technology & Computing, Explained",
  description:
    "Stories about technology, computer science, and the software that shapes the world — written for curious people, not just developers.",
  alternates: { canonical: absoluteUrl("/blog") },
  openGraph: {
    type: "website",
    url: absoluteUrl("/blog"),
    title: "Blog — Technology & Computing, Explained",
    description:
      "Stories about technology, computer science, and the software that shapes the world — written for curious people.",
  },
};

export const revalidate = 300;

export default async function BlogIndexPage() {
  const catalog = await getPostsCatalog();
  const totalPosts =
    catalog.standalone.length +
    catalog.series.reduce((count, group) => count + group.posts.length, 0) +
    catalog.categories.reduce((count, group) => count + group.posts.length, 0);
  const isEmpty = totalPosts === 0;

  return (
    <div
      className="min-h-screen"
      style={{
        background: "var(--paper)",
        color: "var(--ink)",
        fontFamily: "'Source Serif 4', Georgia, serif",
      }}
    >
      <header className="bg-[var(--ink)] border-b-[3px] border-[var(--teal)]">
        <div className="flex items-center justify-between px-5 sm:px-8 lg:px-14 py-3 border-b border-[rgba(var(--teal-rgb),0.2)]">
          <Link
            href="/"
            className="font-mono text-[11px] tracking-[0.22em] uppercase text-[var(--teal-light)] no-underline hover:text-white transition-colors duration-150"
          >
            ← {SITE.domain}
          </Link>
        </div>
        <div className="text-center px-5 py-[10px] font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--teal)]">
          {SITE.authorName} &nbsp;·&nbsp; Technology &amp; Computing
        </div>
      </header>

      <section
        className="bg-[var(--ink)] px-5 sm:px-8 lg:px-14 pt-10 sm:pt-14 pb-10 sm:pb-12 relative overflow-hidden"
        style={{
          backgroundImage:
            "linear-gradient(rgba(var(--teal-light-rgb),0.05) 1px,transparent 1px), linear-gradient(90deg,rgba(var(--teal-light-rgb),0.05) 1px,transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      >
        <div className="flex items-center gap-3 mb-4">
          <span className="block w-6 h-px bg-[var(--teal-light)] shrink-0" />
          <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-[var(--teal-light)]">
            Writing
          </span>
        </div>

        <h1
          className="font-serif font-black text-[var(--mist)] tracking-[-0.02em] m-0 mb-5"
          style={{ fontSize: "clamp(36px, 7vw, 74px)", lineHeight: 1.02 }}
        >
          Tech Stories
          <br />
          <span
            className="font-light italic"
            style={{
              fontSize: "clamp(18px, 3vw, 32px)",
              color: "rgba(var(--teal-light-rgb),0.55)",
            }}
          >
            for curious people.
          </span>
        </h1>

        <p
          className="font-serif font-light text-[rgba(var(--mist-rgb),0.65)] leading-[1.7] max-w-[520px]"
          style={{ fontSize: "clamp(14px, 2vw, 16px)" }}
        >
          Computer science, software history, and the ideas behind the
          technology we use every day — written so anyone can follow along.
        </p>

        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[rgba(var(--teal-rgb),0.5)] mt-5 m-0">
          {totalPosts} {totalPosts === 1 ? "essay" : "essays"} published
          {!isEmpty && catalog.series.length > 0 && (
            <> · {catalog.series.length} series</>
          )}
        </p>
      </section>

      <main className="max-w-[740px] mx-auto px-5 sm:px-8 lg:px-0 py-12 sm:py-16">
        {isEmpty ? (
          <div className="text-center py-20">
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[var(--slate-pale)] mb-2">
              Coming Soon
            </p>
            <p
              className="font-serif italic text-[var(--slate-muted)]"
              style={{ fontSize: "clamp(16px, 2.5vw, 20px)" }}
            >
              The first essay is on its way.
            </p>
          </div>
        ) : (
          <BlogIndexContent catalog={catalog} />
        )}
      </main>

      <footer className="bg-[var(--mist)] border-t border-[var(--rule)] px-5 sm:px-8 lg:px-[60px] py-4 font-mono text-[10px] tracking-[0.12em] uppercase text-[var(--slate-muted)]">
        <div className="max-w-[740px] mx-auto flex flex-col sm:flex-row sm:justify-between gap-1">
          <span>{SITE.authorName} &nbsp;·&nbsp; Writing on Tech</span>
          <Link
            href="/"
            className="text-[var(--teal)] no-underline hover:underline transition-colors"
          >
            {SITE.domain}
          </Link>
        </div>
      </footer>
    </div>
  );
}
