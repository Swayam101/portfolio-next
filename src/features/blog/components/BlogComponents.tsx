// Renderers for the post schema components (IMAGE, STAT_STRIP, GRID, CALLOUT, PULL_QUOTE).
import React from "react";
import Image from "next/image";
import type {
  ImageComponent,
  StatStripComponent,
  GridComponent,
  CalloutComponent,
  PullQuoteComponent,
} from "@/features/blog/types";
import { parseInlineMarkdown } from "@/features/blog/inlineMarkdown";

const Inline = ({ text, className }: { text: string; className?: string }) => (
  <span className={className} dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(text) }} />
);

// ── IMAGE ──────────────────────────────────────────────────
export function ImageBlock({ component, figNum }: { component: ImageComponent; figNum: number }) {
  const aspectClass =
    component.ASPECT === "hero"
      ? "aspect-video"
      : component.ASPECT === "square"
        ? "aspect-square"
        : "aspect-[3/2]";

  const hasSrc = typeof component.SRC === "string" && component.SRC.trim() !== "";

  return (
    <figure className="my-8 sm:my-10 mx-0">
      {hasSrc ? (
        <Image
          src={component.SRC!}
          alt={component.DESCRIPTION || component.TITLE}
          width={1200}
          height={800}
          unoptimized
          className={`w-full block border border-[var(--rule)] ${aspectClass} object-cover`}
        />
      ) : (
        <div
          className={`w-full ${aspectClass} bg-[var(--mist)] border border-[var(--rule)] flex items-center justify-center`}
        >
          <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-[var(--slate-muted)] text-center px-4">
            {component.DESCRIPTION ?? component.TITLE}
          </span>
        </div>
      )}
      <figcaption className="font-mono text-[10px] sm:text-[11px] text-[var(--slate-muted)] tracking-[0.07em] pt-[9px] border-t border-[var(--rule)] mt-[6px]">
        {figNum > 0 ? `Fig. ${figNum} — ` : ""}{component.TITLE}
      </figcaption>
    </figure>
  );
}

// ── STAT STRIP ─────────────────────────────────────────────
export function StatStripResponsive({ component }: { component: StatStripComponent }) {
  return (
    <div
      className="my-8 sm:my-10 border border-[var(--rule)] grid gap-px"
      style={{
        background: "var(--rule)",
        gridTemplateColumns: `repeat(auto-fit, minmax(120px, 1fr))`,
      }}
    >
      {component.STATS.map((stat, i) => (
        <div key={i} className="bg-[var(--paper)] px-4 py-6 text-center">
          <span className="font-serif font-black text-[28px] sm:text-[34px] text-[var(--ink)] block leading-none mb-[6px]">
            {stat.NUM}
          </span>
          <span className="font-mono text-[10px] tracking-[0.13em] uppercase text-[var(--slate-muted)] block max-w-[120px] mx-auto">
            {stat.LABEL}
          </span>
        </div>
      ))}
    </div>
  );
}

// ── GRID ───────────────────────────────────────────────────
export function GridBlock({ component }: { component: GridComponent }) {
  const count = component.ITEMS.length;
  // 1 col on mobile, 2 cols on sm+, but if only 1 item always full width
  const cols = count === 1 ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2";

  return (
    <div
      className={`my-8 sm:my-10 grid ${cols} gap-px border border-[var(--rule)]`}
      style={{ background: "var(--rule)" }}
    >
      {component.ITEMS.map((item, i) => (
        <div key={i} className="bg-[var(--paper)] p-5 sm:p-6 relative overflow-hidden">
          {/* Ghost number */}
          <span className="font-serif font-black text-[48px] sm:text-[52px] text-[var(--mist)] absolute top-1 right-3 leading-none select-none pointer-events-none">
            {item.NUM}
          </span>
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[var(--teal)] mb-[6px] block">
            {item.LABEL}
          </span>
          <div className="font-serif text-[15px] sm:text-[16px] font-bold text-[var(--ink)] mb-[6px] pr-6">
            {item.TITLE}
          </div>
          <p className="text-[13px] sm:text-[14px] leading-[1.6] text-[var(--slate-dark)] m-0">
            <Inline text={item.BODY} />
          </p>
        </div>
      ))}
    </div>
  );
}

// ── CALLOUT ────────────────────────────────────────────────
export function Callout({ component }: { component: CalloutComponent }) {
  const isRed = component.STYLE === "red";
  return (
    <div
      className={`my-7 sm:my-8 px-5 sm:px-6 py-5 bg-[var(--callout-bg)] text-[15px] sm:text-[16px] leading-[1.7]`}
      style={{
        borderLeft: `4px solid ${isRed ? "var(--ink)" : "var(--gold)"}`,
      }}
    >
      <p className="m-0 text-[var(--ink)]">
        <Inline text={component.TEXT} />
      </p>
    </div>
  );
}

// ── PULL QUOTE ─────────────────────────────────────────────
export function PullQuote({ component }: { component: PullQuoteComponent }) {
  return (
    <div className="my-8 sm:my-10 bg-[var(--ink)] px-6 sm:px-8 py-6 sm:py-7 pl-10 sm:pl-14 relative">
      {/* Opening quote mark */}
      <span
        className="font-serif text-[80px] sm:text-[96px] text-[var(--teal)] absolute top-[-10px] sm:top-[-12px] left-2 sm:left-3 leading-none opacity-70 select-none pointer-events-none"
        aria-hidden
      >
        &ldquo;
      </span>
      <p
        className="font-serif italic leading-[1.6] text-[var(--mist)] m-0"
        style={{ fontSize: "clamp(16px, 2.2vw, 19px)" }}
      >
        <Inline text={component.TEXT} />
      </p>
    </div>
  );
}
