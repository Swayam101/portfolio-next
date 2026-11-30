"use client";

import { useEffect, useRef } from "react";
import { useHydrationSafeMediaQuery } from "@/hooks/useHydrationSafeMediaQuery";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const PATH_D = "M -70,300 L 165,300 A 25 25 0 0 1 190 325 L 190,1000";

/**
 * Dotted path on the left: horizontal from the left edge → rounded corner → straight down.
 * The rocket follows the path (getPointAtLength) and the dotted trail is drawn behind it.
 */
export function PathRocketAnimation({
  sectionRef,
}: {
  sectionRef: React.RefObject<HTMLElement | null>;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rocketRef = useRef<SVGImageElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const isMobile = useHydrationSafeMediaQuery({ maxWidth: 767 });

  const rocketW = isMobile ? 120 : 330;
  const rocketH = isMobile ? 80 : 330;

  useEffect(() => {
    if (isMobile) return;
    const section = sectionRef.current;
    const container = containerRef.current;
    const rocket = rocketRef.current;
    const path = pathRef.current;
    if (!section || !container || !rocket || !path) return;

    const trail = trailRef.current;
    const pathLength = path.getTotalLength();
    // The dotted line is revealed through a solid mask stroke that grows behind the rocket.
    if (trail) {
      trail.style.strokeDasharray = `${pathLength}`;
      trail.style.strokeDashoffset = `${pathLength}`;
    }

    const setProgress = (progress: number) => {
      const len = progress * pathLength;
      const pt = path.getPointAtLength(len);
      const ptAhead = path.getPointAtLength(Math.min(len + 2, pathLength));
      const deg = (Math.atan2(ptAhead.y - pt.y, ptAhead.x - pt.x) * 180) / Math.PI;
      rocket.setAttribute("x", String(pt.x - rocketW / 2));
      rocket.setAttribute("y", String(pt.y - rocketH / 2));
      rocket.setAttribute("transform", `rotate(${deg} ${pt.x} ${pt.y})`);
      if (trail) trail.style.strokeDashoffset = `${pathLength - len}`;
    };

    // One timeline drives rocket + trail so they never drift apart.
    // Window: section top at 38% → section bottom at 30% of the viewport — keeps the rocket
    // riding near the middle of the viewport beside the cards, finishing with the last one.
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top 38%",
        end: "bottom 30%",
        scrub: 1,
      },
    });
    tl.to({}, { duration: 1, ease: "none", onUpdate() { setProgress(this.progress()); } });
    setProgress(0);

    return () => {
      ScrollTrigger.getAll().forEach((st) => {
        if (st.trigger === section) st.kill();
      });
    };
  }, [sectionRef, rocketW, rocketH, isMobile]);

  if (isMobile) return null;

  return (
    <div
      ref={containerRef}
      className="absolute left-0 top-0 w-[35%] min-w-[220px] max-w-[320px] h-full pointer-events-none z-20 overflow-visible"
      aria-hidden
    >
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="-150 0 660 900"
        preserveAspectRatio="xMinYMin slice"
        style={{ overflow: "visible" }}
      >
        <defs>
          <mask id="rocket-trail-mask" maskUnits="userSpaceOnUse" x="-200" y="0" width="800" height="1100">
            <path ref={trailRef} d={PATH_D} fill="none" stroke="white" strokeWidth="8" />
          </mask>
        </defs>
        <path
          ref={pathRef}
          d={PATH_D}
          mask="url(#rocket-trail-mask)"
          fill="none"
          stroke="var(--pacific-blue)"
          strokeWidth="1.5"
          strokeOpacity="0.6"
          strokeLinecap="round"
          strokeDasharray="5 5"
        />
        <image
          ref={rocketRef}
          href="/isit2.webp"
          x={-70 - rocketW / 2}
          y={240 - rocketH / 2}
          width={rocketW}
          height={rocketH}
          preserveAspectRatio="xMidYMid meet"
        />
      </svg>
    </div>
  );
}
