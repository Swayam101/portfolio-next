"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import { ABOUT_STATS } from "@/data/about";
import { SERVICES } from "@/data/services";
import { ServiceCard } from "@/components/about/ServiceCard";
import { SITE } from "@/config/site";
import { CrewBadge } from "@/components/about/CrewBadge";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { usePopIn } from "@/hooks/usePopIn";

const GRADIENT_START = `
  conic-gradient(
    from -45deg at bottom,
    transparent,
    rgba(var(--yale-blue-rgb), 0) 1deg 89deg,
    var(--frozen-water) 90deg
  ) 50% / 80px 100%
`;
const GRADIENT_MID = `
  conic-gradient(
    from -45deg at bottom,
    transparent,
    rgba(var(--yale-blue-rgb), 0.5) 1deg 89deg,
    var(--frozen-water) 90deg
  ) 50% / 80px 100%
`;
const GRADIENT_END = `
  conic-gradient(
    from -45deg at bottom,
    transparent,
    rgba(var(--yale-blue-rgb), 1) 1deg 89deg,
    var(--frozen-water) 90deg
  ) 50% / 80px 100%
`;

const CARD_TILTS = [-2, 1.5, 1, -1.5, 1.2, -1];

export function AboutMeSection() {
  const topGradientRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const badgeColRef = useRef<HTMLDivElement>(null);
  const contentColRef = useRef<HTMLDivElement>(null);

  usePopIn(badgeColRef, { start: "top 80%" });
  usePopIn(contentColRef, { start: "top 75%" });

  // Zigzag transition matching hero section
  useEffect(() => {
    const hero = document.getElementById("hero");
    const topEl = topGradientRef.current;
    if (!hero || !topEl) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "center top",
        scrub: true,
      },
    });

    // Phase 1: Light tint
    tl.fromTo(
      [topEl],
      { background: GRADIENT_START },
      { background: GRADIENT_MID, duration: 1, ease: "none" },
      0
    );

    // Phase 2: Darken to yale-blue
    tl.to(
      [topEl],
      { background: GRADIENT_END, duration: 1.4, ease: "none" },
      ">"
    );

    return () => tl.scrollTrigger?.kill();
  }, []);

  return (
    <section ref={sectionRef} id="about" className="relative bg-[var(--frozen-water)] overflow-hidden">
      {/* Zigzag top transition matching hero */}
      <div ref={topGradientRef} className="absolute top-0 left-0 w-full h-10" style={{ background: GRADIENT_START }} />

      {/* Floating space decor */}
      <div aria-hidden className="hidden md:block absolute left-[3%] top-40 w-40 lg:w-52 anim-bob pointer-events-none" style={{ ["--tilt" as string]: "-8deg" }}>
        <Image src="/astronaut.webp" alt="" width={260} height={260} className="w-full h-auto drop-shadow-lg" />
      </div>
      <div aria-hidden className="absolute right-[3%] top-24 w-24 md:w-36 anim-bob pointer-events-none" style={{ ["--tilt" as string]: "10deg", animationDelay: "-2s" }}>
        <Image src="/satellite.webp" alt="" width={200} height={200} className="w-full h-auto drop-shadow-md" />
      </div>
      <span aria-hidden className="absolute top-32 left-1/3 text-[var(--pacific-blue)] text-2xl select-none">✦</span>
      <span aria-hidden className="absolute bottom-24 right-1/4 text-[var(--pacific-blue)] text-xl select-none">✦</span>

      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-28 md:pt-36 pb-24 md:pb-32">
        <SectionTitle eyebrow="01 · About me" lead="Helping businesses" highlight="go online" align="center" />

        <div className="mt-16 grid gap-14 lg:gap-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-start">
          {/* Badge + speech bubble */}
          <div ref={badgeColRef} className="relative flex flex-col items-center gap-10 pt-6">
            <div data-pop className="w-full">
              <CrewBadge />
            </div>
            <div data-pop className="relative max-w-[340px]">
              <div className="sticker px-5 py-4 bg-white" style={{ ["--tilt" as string]: "2deg" }}>
                <p className="m-0 font-['Bebas_Neue'] tracking-[0.2em] text-sm text-[var(--fresh-sky)]">Current obsession</p>
                <p className="m-0 text-xl font-bold text-[var(--yale-blue)] leading-snug">
                  Software that works while I&apos;m asleep. 😴
                </p>
              </div>
              {/* Bubble tail */}
              <span aria-hidden className="absolute -top-3 left-12 w-6 h-6 rotate-45 bg-white border-l-[2.5px] border-t-[2.5px] border-[var(--yale-blue)]" />
            </div>
          </div>

          {/* Statement, stats, skills */}
          <div ref={contentColRef} className="flex flex-col gap-8">
            <p data-pop className="m-0 font-bold text-[var(--yale-blue)] leading-[1.1]" style={{ fontSize: "clamp(1.9rem, 4vw, 2.9rem)" }}>
              Your <span className="text-[var(--fresh-sky)]">website, app &amp; search presence</span> — built by one
              developer in {SITE.location.city}.
            </p>
            <p data-pop className="m-0 sn-pro text-lg leading-relaxed text-[rgba(var(--yale-blue-rgb),0.8)] max-w-xl">
              I&apos;m a freelance website &amp; mobile app developer in Indore. I get businesses online with fast websites
              and Android &amp; iOS apps, then make sure customers find them on Google, Maps and AI assistants with SEO,
              GEO &amp; AEO. Ready for more? I also build SaaS products, blockchain features and applied-AI automation.
            </p>

            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              {ABOUT_STATS.map((stat, i) => (
                <div key={stat.label} data-pop>
                <div
                  className="sticker text-center px-2 py-4 bg-[var(--frozen-water)]"
                  style={{ ["--tilt" as string]: `${[-2, 1.5, -1][i]}deg`, boxShadow: "4px 4px 0 var(--yale-blue)" }}
                >
                  <p className="m-0 text-3xl sm:text-4xl font-bold text-[var(--yale-blue)] leading-none">{stat.value}</p>
                  <p className="m-0 mt-1 font-['Bebas_Neue'] tracking-[0.14em] text-xs sm:text-sm text-[var(--fresh-sky)]">
                    {stat.label}
                  </p>
                </div>
                </div>
              ))}
            </div>

            <h3 data-pop className="m-0 mt-2 font-['Bebas_Neue'] tracking-[0.2em] text-lg text-[var(--fresh-sky)]">
              What I do
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {SERVICES.map((service, i) => (
                <div key={service.slug} id={service.slug} data-pop>
                  <ServiceCard service={service} tilt={CARD_TILTS[i % CARD_TILTS.length]} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
