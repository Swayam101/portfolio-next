"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { gsap } from "@/lib/gsap";
import { palette } from "@/config/theme";
import { trackExternalLink } from "@/features/analytics/track";

/** Element follows the cursor slightly while hovered, then springs back. */
function useMagnetic(strength = 0.38) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * strength;
      const y = (e.clientY - (r.top + r.height / 2)) * strength;
      gsap.to(el, { x, y, duration: 0.35, ease: "power2.out" });
    };
    const onLeave = () => gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1,0.4)" });
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [strength]);
  return ref;
}

export function SocialButton({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  const ref = useMagnetic(0.45) as RefObject<HTMLAnchorElement>;
  const [hov, setHov] = useState(false);
  
  const handleClick = () => trackExternalLink(label.toLowerCase(), href, "footer");

  return (
    <a
      ref={ref as RefObject<HTMLAnchorElement>}
      href={href}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={handleClick}
      className="grid place-items-center w-14 h-14 shrink-0 rounded-full border-[2.5px] no-underline transition-colors duration-200"
      style={{
        background: hov ? palette.pacificBlue : palette.paleSky,
        borderColor: palette.paleSky,
        color: palette.yaleBlue,
        boxShadow: `4px 4px 0 ${palette.pacificBlue}`,
      }}
    >
      {children}
    </a>
  );
}
