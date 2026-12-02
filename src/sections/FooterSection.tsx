"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { scrollToSection } from "@/lib/scrollToSection";
import { SITE, SOCIAL, SOCIAL_LINKS } from "@/config/site";
import { NAV_LINKS } from "@/config/navigation";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { SocialButton } from "@/components/footer/SocialButton";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { usePopIn } from "@/hooks/usePopIn";
import { trackEmailClick, trackExternalLink, trackNavClick } from "@/features/analytics/track";

export function FooterSection() {
  const year = new Date().getFullYear();
  const contentRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  usePopIn(contentRef, { start: "top 85%" });

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      trackEmailClick("footer", "copy");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${SITE.email}`;
    }
  };

  return (
    <footer id="footer-cta" className="relative w-full overflow-hidden bg-[var(--yale-blue)] pt-28 sm:pt-36">
      {/* Dot texture */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: "radial-gradient(rgba(var(--pacific-blue-rgb),0.18) 1.2px, transparent 1.2px)", backgroundSize: "26px 26px" }}
      />
      {/* Single floating decoration */}
      <div aria-hidden className="absolute right-[4%] top-16 w-24 sm:w-40 anim-bob pointer-events-none" style={{ ["--tilt" as string]: "1deg" }}>
        <Image src="/planet.webp" alt="" width={200} height={200} className="w-full h-auto" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 flex flex-col items-center text-center gap-10">
        <SectionTitle eyebrow="06 · Get in touch" lead="Let's build" highlight="something wild." tone="dark" align="center" />

        <div ref={contentRef} className="flex flex-col items-center gap-8">
          <p data-pop className="m-0 sn-pro text-lg sm:text-xl text-[var(--frozen-water)]/85 max-w-lg">
            Based in Indore, working with businesses across India. Open for freelance projects &amp; full-time roles —
            bring the idea, I&apos;ll bring the rocket fuel.
          </p>

          <div data-pop className="flex flex-col sm:flex-row items-center gap-4 max-w-full">
            <a href={`mailto:${SITE.email}`} onClick={() => trackEmailClick("footer", "mailto")} className="chunky-btn chunky-btn--light chunky-btn--on-dark px-6 py-3.5 text-xl">
              ✉ <span className="sm:hidden">Email me</span>
              <span className="hidden sm:inline">{SITE.email}</span>
            </a>
            <button type="button" onClick={copyEmail} className="chunky-btn chunky-btn--dark chunky-btn--on-dark px-5 py-3.5 text-lg border-[var(--pale-sky)]">
              {copied ? "Copied! ✓" : "Copy"}
            </button>
          </div>

          {/* Big WhatsApp and Telegram buttons */}
          <div data-pop className="flex flex-col sm:flex-row items-center gap-4 max-w-full">
            <a 
              href={SOCIAL.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackExternalLink("whatsapp", SOCIAL.whatsapp, "footer")}
              className="chunky-btn chunky-btn--light chunky-btn--on-dark px-8 py-4 text-xl flex items-center gap-3"
            >
              <Image src="/whatsapp.svg" alt="" width={28} height={28} className="w-7 h-7" />
              WhatsApp
            </a>
            <a 
              href={SOCIAL.telegram}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackExternalLink("telegram", SOCIAL.telegram, "footer")}
              className="chunky-btn chunky-btn--light chunky-btn--on-dark px-8 py-4 text-xl flex items-center gap-3"
            >
              <Image src="/telegram.svg" alt="" width={28} height={28} className="w-7 h-7" />
              Telegram
            </a>
          </div>

          <div data-pop className="flex flex-wrap justify-center gap-4">
            {SOCIAL_LINKS.map(({ href, label, icon }) => (
              <SocialButton key={label} href={href} label={label}>
                <SocialIcon name={icon} />
              </SocialButton>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative z-10 mt-24 border-t-[2.5px] border-[rgba(var(--pacific-blue-rgb),0.35)]">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[var(--frozen-water)]/70">
          <span className="sn-pro text-sm">
            © {year} {SITE.authorName} · Built with Next.js, GSAP &amp; too much coffee ☕
          </span>
          <nav aria-label="Footer navigation" className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.targetId ? `#${link.targetId}` : "#hero"}
                onClick={(e) => {
                  e.preventDefault();
                  trackNavClick(link.label, "footer", link.targetId || "hero");
                  scrollToSection(link.targetId);
                }}
                className="sn-pro font-bold tracking-[0.14em] text-[var(--frozen-water)]/70 hover:text-[var(--pale-sky)] no-underline uppercase"
              >
                {link.label}
              </a>
            ))}
            <Link href="/blog" onClick={() => trackNavClick("Blog", "footer", "/blog")} className="sn-pro font-bold tracking-[0.14em] text-[var(--frozen-water)]/70 hover:text-[var(--pale-sky)] no-underline uppercase">
              Blog
            </Link>
          </nav>
          <button
            type="button"
            onClick={() => {
              trackNavClick("Back to orbit", "footer", "hero");
              scrollToSection("");
            }}
            className="sn-pro font-bold tracking-[0.14em] text-[var(--pale-sky)] hover:-translate-y-0.5 transition-transform uppercase"
          >
            Back to orbit ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
