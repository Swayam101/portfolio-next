"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { scrollToSection } from "@/lib/scrollToSection";
import { trackCtaLead, trackNavClick } from "@/features/analytics/track";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { SpinBadge } from "@/components/ui/SpinBadge";
import { usePopIn } from "@/hooks/usePopIn";

const PROMISES = ["Strategy first", "Clean code always", "Zero fluff"];

export const CTASection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const puppetRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  usePopIn(contentRef, { start: "top 75%" });

  useEffect(() => {
    const section = sectionRef.current;
    const puppet = puppetRef.current;

    if (!section || !puppet) return;

    // Puppet animation
    const puppetTl = gsap.timeline({ paused: true });
    puppetTl.eventCallback("onComplete", () => { puppetTl.pause(0); });

    const puppetSt = ScrollTrigger.create({
      trigger: section,
      start: "center 55%",
      onEnter: () => puppetTl.restart(),
    });

    puppetTl.fromTo(
      puppet,
      { x: "-120%", rotation: 4, opacity: 0 },
      {
        x: "0%",
        rotation: -2,
        opacity: 1,
        duration: 0.5,
        ease: "back.out(1.2)",
      }
    )
      .to(puppet, { rotation: 1.5, duration: 0.15, yoyo: true, repeat: 1 })
      .to(puppet, {
        x: "-130%",
        rotation: -4,
        opacity: 0,
        duration: 0.5,
        ease: "back.in(1.1)",
      });

    return () => {
      puppetSt.kill();
    };
  }, []);

  return (
    <section
      id="contact"
      ref={sectionRef}
      style={{ clipPath: "polygon(0 10%, 100% 0, 100% 90%, 0 100%)" }}
      className="relative bg-[var(--yale-blue)] text-center min-h-[650px] px-6 sm:px-0 py-12 sm:py-24 overflow-hidden"
    >
      {/* Dot texture + sparkles */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: "radial-gradient(rgba(var(--pacific-blue-rgb),0.18) 1.2px, transparent 1.2px)", backgroundSize: "26px 26px" }}
      />
      <span aria-hidden className="absolute top-[22%] left-[12%] text-[var(--pacific-blue)] text-2xl opacity-60 select-none">✦</span>
      <span aria-hidden className="absolute bottom-[22%] right-[14%] text-[var(--pale-sky)] text-xl opacity-40 select-none">✦</span>

      <SpinBadge
        text="AVAILABLE FOR WORK ✦ AVAILABLE FOR WORK ✦ "
        className="absolute left-[8%] top-[20%] hidden md:grid"
      />

      <div className="relative z-10 w-full max-w-3xl mx-auto py-24 sm:py-28 flex flex-col items-center gap-8">
        <SpinBadge text="AVAILABLE FOR WORK ✦ AVAILABLE FOR WORK ✦ " size={96} className="relative md:hidden" />
        <SectionTitle eyebrow="02 · Let's talk" lead="Got a project?" highlight="Let's ship it." tone="dark" align="center" />

        <div ref={contentRef} className="flex flex-col items-center gap-7">
          <p data-pop className="m-0 text-xl sm:text-2xl text-white leading-relaxed sn-pro font-medium max-w-2xl">
            Website, mobile app, SaaS or AI automation — I turn ideas into products that get found, get used and get
            you customers.
          </p>

          <ul className="flex flex-wrap justify-center gap-3 m-0 p-0 list-none">
            {PROMISES.map((promise, i) => (
              <li key={promise} data-pop>
                <span
                  className="sticker inline-block px-4 py-2 text-lg font-bold text-[var(--yale-blue)]"
                  style={{ ["--tilt" as string]: `${[-3, 2, -1.5][i]}deg`, boxShadow: "4px 4px 0 var(--pacific-blue)" }}
                >
                  {promise}
                </span>
              </li>
            ))}
          </ul>

          <div data-pop className="flex flex-col sm:flex-row items-center gap-5 mt-2">
            <a
              href="#contact-form"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("contact-form");
                trackCtaLead("Hit Me Up", "cta_section");
              }}
              className="chunky-btn chunky-btn--light chunky-btn--on-dark text-2xl px-9 py-4"
            >
              Hit Me Up ↗
            </a>
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                trackNavClick("Peek at my work", "cta", "projects");
                scrollToSection("projects");
              }}
              className="sn-pro text-[var(--pale-sky)] underline underline-offset-4 decoration-2 decoration-[var(--pacific-blue)] hover:text-white"
            >
              or peek at my work ↓
            </a>
          </div>
        </div>
      </div>

      {/* Katputli puppet: cta scene with wooden stick — enters from left, leaves */}
      <div
        ref={puppetRef}
        className="absolute left-[6%] top-1/2 -translate-y-1/2 z-20 pointer-events-none"
        style={{
          transformOrigin: "left center",
          width: "clamp(200px, 38vw, 480px)",
        }}
      >
        <div className="relative flex items-center">
          <div
            className="absolute right-full top-1/2 -translate-y-1/2 w-48 h-7 rounded-full"
            style={{
              background: "linear-gradient(180deg, var(--wood-light) 0%, var(--wood) 30%, var(--wood-dark) 50%, var(--wood) 70%, var(--wood-light) 100%)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -1px 0 rgba(0,0,0,0.4), 0 2px 4px rgba(0,0,0,0.3)",
            }}
          />
          <Image
            src="/cta.webp"
            alt="Contact Swayam for freelance full-stack development"
            width={480}
            height={480}
            className="w-full h-auto object-contain"
          />
        </div>
      </div>
    </section>
  );
};
