"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useHydrationSafeMediaQuery } from "@/hooks/useHydrationSafeMediaQuery";
import { scrollToSection } from "@/lib/scrollToSection";
import { SOCIAL_LINKS } from "@/config/site";
import { NAV_LINKS } from "@/config/navigation";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { gsap } from "@/lib/gsap";
import { trackExternalLink, trackNavClick } from "@/features/analytics/track";

export function FloatingNav() {
  const [open, setOpen] = useState(false);
  const [showOnDesktop, setShowOnDesktop] = useState(false);
  const isMobile = useHydrationSafeMediaQuery({ maxWidth: 767 });
  const backdropRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const header = document.getElementById("main-header");
    if (!header) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowOnDesktop(!entry.isIntersecting);
      },
      { threshold: 0, rootMargin: "0px" }
    );

    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  const visible = isMobile || showOnDesktop;

  useEffect(() => {
    const backdrop = backdropRef.current;
    const sidebar = sidebarRef.current;
    if (!backdrop || !sidebar) return;

    if (open) {
      document.body.style.overflow = "hidden";
      gsap.to(backdrop, { opacity: 1, duration: 0.4, ease: "power2.out" });
      gsap.to(sidebar, { x: 0, duration: 0.5, ease: "power3.out", overwrite: true });
      // Focus first nav link when sidebar opens (focus trap)
      const firstLink = sidebar.querySelector<HTMLAnchorElement>("a.sidebar-nav-link");
      requestAnimationFrame(() => firstLink?.focus());
    } else {
      gsap.to(backdrop, { opacity: 0, duration: 0.3, ease: "power2.in" });
      gsap.to(sidebar, {
        x: "100%",
        duration: 0.45,
        ease: "power3.in",
        overwrite: true,
        onComplete: () => {
          document.body.style.overflow = "";
          menuBtnRef.current?.focus();
        },
      });
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    const sidebar = sidebarRef.current;
    if (sidebar) gsap.set(sidebar, { x: "100%" });
  }, []);

  return (
    <>
      <style>{`
        .floating-nav-bar { transition: transform 0.3s ease; }
        .floating-nav-btn:hover .floating-nav-bar { transform: rotate(5deg) scale(1.05); }
        .sidebar-nav-link {
          position: relative;
          transition: color 0.25s ease, transform 0.25s ease;
        }
        .sidebar-nav-link::after {
          content: '';
          position: absolute;
          left: 0;
          bottom: -4px;
          width: 0;
          height: 2px;
          background: var(--pacific-blue);
          transition: width 0.4s cubic-bezier(0.22,1,0.36,1);
        }
        .sidebar-nav-link:hover {
          color: var(--pacific-blue);
          transform: translateX(8px);
        }
        .sidebar-nav-link:hover::after {
          width: 100%;
        }
      `}</style>

      {/* Fixed hamburger — top right, bigger */}
      <div
        className="fixed top-6 right-6 z-[100] transition-opacity duration-300"
        style={{
          opacity: visible ? 1 : 0,
          pointerEvents: visible ? "auto" : "none",
        }}
      >
        <div
          className="flex items-center justify-center rounded-full w-14 h-14 sm:w-16 sm:h-16 bg-[var(--pale-sky)] shadow-xl border-2 border-[rgba(var(--pacific-blue-rgb),0.4)] hover:border-[var(--pacific-blue)] transition-colors duration-300"
          style={{ transform: "scale(1.15)" }}
        >
          <button
            ref={menuBtnRef}
            onClick={() => setOpen(!open)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setOpen((prev) => !prev);
              }
            }}
            className="bg-transparent border-none cursor-pointer outline-none w-full h-full flex items-center justify-center p-3 floating-nav-btn"
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 64 52"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="floating-nav-bar"
            >
              <path
                d={open ? "M10,10 Q32,32 54,42" : "M6,9 Q24,7 58,11"}
                stroke="var(--yale-blue)"
                strokeWidth="6.5"
                strokeLinecap="round"
                style={{ transition: "d 0.45s cubic-bezier(0.34,1.3,0.64,1)" }}
              />
              <path
                d={open ? "M54,10 Q32,32 10,42" : "M12,26 Q28,24 50,27"}
                stroke="var(--yale-blue)"
                strokeWidth="4"
                strokeLinecap="round"
                style={{ transition: "d 0.45s cubic-bezier(0.34,1.3,0.64,1)" }}
              />
              <path
                d={open ? "M32,26 Q32,26 32,26" : "M4,42 Q26,39 56,44"}
                stroke="var(--yale-blue)"
                strokeWidth="5.5"
                strokeLinecap="round"
                style={{
                  transition: "d 0.4s cubic-bezier(0.34,1.3,0.64,1), opacity 0.3s ease",
                  opacity: open ? 0 : 1,
                }}
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Sidebar overlay + panel */}
      <div
        className="fixed inset-0 z-[99] pointer-events-none"
        style={{ pointerEvents: open ? "auto" : "none" }}
      >
        {/* Backdrop */}
        <div
          ref={backdropRef}
          className="absolute inset-0 bg-[var(--yale-blue)]/70 backdrop-blur-md"
          style={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          aria-hidden
        />

        {/* Sidebar panel — GSAP-animated slide */}
        <div
          ref={sidebarRef}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          aria-hidden={!open}
          inert={!open ? true : undefined}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
          className="absolute top-0 right-0 h-full w-[min(380px,90vw)] bg-[var(--frozen-water)] shadow-[-8px_0_40px_rgba(var(--yale-blue-rgb),0.15)] flex flex-col pt-28 px-10 pb-8"
          style={{
            transform: "translateX(100%)",
            borderLeft: "3px solid rgba(var(--pacific-blue-rgb),0.4)",
          }}
        >
          {/** Nav with index numbers */}
          <nav className="flex-1 sn-pro">
            <ul className="flex flex-col gap-8">
              {NAV_LINKS.map(({ label, targetId }, i) => (
                <li key={label}>
                  <a
                    href={targetId ? `#${targetId}` : "#hero"}
                    className="sidebar-nav-link flex items-baseline gap-4 no-underline group"
                    onClick={(e) => {
                      e.preventDefault();
                      trackNavClick(label, "floating_nav", targetId || "hero");
                      scrollToSection(targetId);
                      setOpen(false);
                    }}
                  >
                    <span
                      className="font-['Bebas_Neue'] text-5xl text-[var(--pacific-blue)] opacity-60 group-hover:opacity-100 transition-opacity duration-300"
                      style={{ lineHeight: 0.9 }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-2xl font-light text-[var(--yale-blue)] group-hover:text-[var(--pacific-blue)] transition-colors duration-300">
                      {label}
                    </span>
                  </a>
                </li>
              ))}
              {/* Writing — real page link */}
              <li>
                <Link
                  href="/blog"
                  className="sidebar-nav-link flex items-baseline gap-4 no-underline group"
                  onClick={() => {
                    trackNavClick("Writing", "floating_nav", "/blog");
                    setOpen(false);
                  }}
                >
                  <span
                    className="font-['Bebas_Neue'] text-5xl text-[var(--pacific-blue)] opacity-60 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ lineHeight: 0.9 }}
                  >
                    {String(NAV_LINKS.length + 1).padStart(2, "0")}
                  </span>
                  <span className="text-2xl font-light text-[var(--yale-blue)] group-hover:text-[var(--pacific-blue)] transition-colors duration-300">
                    Writing
                  </span>
                </Link>
              </li>
            </ul>
          </nav>

          {/** Social links footer */}
          <div className="flex flex-col gap-4 pt-8 border-t-2 border-[rgba(var(--pacific-blue-rgb),0.25)]">
            <span className="font-['Bebas_Neue'] text-xs tracking-[0.25em] text-[var(--pacific-blue)] opacity-80">
              CONNECT
            </span>
            <div className="flex gap-3">
              {SOCIAL_LINKS.map(({ href, label, icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  onClick={() => trackExternalLink(label.toLowerCase(), href, "floating_nav")}
                  className="w-10 h-10 rounded-full flex items-center justify-center border-2 border-[rgba(var(--pacific-blue-rgb),0.4)] text-[var(--yale-blue)] hover:bg-[var(--pacific-blue)] hover:text-[var(--pale-sky)] hover:border-[var(--pacific-blue)] transition-all duration-300 hover:scale-110"
                >
                  <SocialIcon name={icon} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
