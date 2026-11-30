"use client";

import { useRef } from "react";
import { FAQ } from "@/data/faq";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { usePopIn } from "@/hooks/usePopIn";
import { scrollToSection } from "@/lib/scrollToSection";
import { trackNavClick } from "@/features/analytics/track";

/**
 * Answer-first FAQ. Uses native <details> so answers are in the HTML for search engines and AI crawlers,
 * and mirrors the FAQPage structured data (same `FAQ` data).
 */
export function FaqSection() {
  const listRef = useRef<HTMLDivElement>(null);
  usePopIn(listRef, { stagger: 0.06 });

  return (
    <section id="faq" className="relative w-full overflow-hidden bg-[var(--frozen-water)] py-24 md:py-32 px-6">
      <span aria-hidden className="absolute top-20 left-[10%] text-[var(--pacific-blue)] text-2xl select-none">✦</span>
      <div className="max-w-6xl mx-auto grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] items-start">
        <div className="flex flex-col gap-6 lg:sticky lg:top-24">
          <SectionTitle eyebrow="05 · FAQ" lead="Questions," highlight="answered" size="md" />
          <p className="m-0 sn-pro text-lg text-[rgba(var(--yale-blue-rgb),0.8)] max-w-sm">
            Websites, apps, SEO, GEO &amp; AEO — the things business owners in Indore ask me most.
          </p>
          <a
            href="#contact-form"
            onClick={(e) => {
              e.preventDefault();
              trackNavClick("Ask your own question", "cta", "contact-form");
              scrollToSection("contact-form");
            }}
            className="chunky-btn chunky-btn--dark self-start px-6 py-3 text-lg"
          >
            Ask your own question →
          </a>
        </div>

        <div ref={listRef} className="flex flex-col gap-4">
          {FAQ.map((item, i) => (
            <div key={item.question} data-pop>
              <details
                className="faq-item sticker bg-white"
                style={{ ["--tilt" as string]: `${i % 2 ? 0.6 : -0.6}deg`, boxShadow: "4px 4px 0 var(--yale-blue)" }}
                open={i === 0}
              >
                <summary className="flex items-start justify-between gap-4 px-5 py-4">
                  <h3 className="m-0 text-lg sm:text-xl font-bold leading-snug text-[var(--yale-blue)]">{item.question}</h3>
                  <span
                    aria-hidden
                    className="faq-icon grid place-items-center shrink-0 w-8 h-8 rounded-full bg-[var(--yale-blue)] text-[var(--pale-sky)] text-xl leading-none"
                  >
                    +
                  </span>
                </summary>
                <p className="m-0 px-5 pb-5 -mt-1 sn-pro text-[0.98rem] leading-relaxed text-[rgba(var(--yale-blue-rgb),0.85)]">
                  {item.answer}
                </p>
              </details>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
