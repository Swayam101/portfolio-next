"use client";

import React from 'react'
import Link from 'next/link'
import { scrollToSection } from '@/lib/scrollToSection'
import { NAV_LINKS } from '@/config/navigation'
import { WaveTextHover } from "@/components/hero/WaveTextHover";
import { trackNavClick } from "@/features/analytics/track";

export const Header: React.FC = () => {
  return (
    <div id="main-header" className="flex justify-around items-center w-full h-[72px] sm:h-[100px] bg-[transparent]">
      <div className="flex gap-2 sm:gap-6 items-center">
        <span className="text-xl sm:text-3xl font-bold text-[var(--yale-blue)]">
          <WaveTextHover text="Swayam" />
        </span>
        <span className="text-xl sm:text-3xl font-bold text-[var(--pacific-blue)]">
          <WaveTextHover text="Prajapat" />
        </span>
      </div>
      <div style={{ fontWeight: 300 }} className="hidden sm:block sn-pro text-xl text-right text-[var(--fresh-sky)]">
        <nav>
          <ul className="flex gap-8 text-right items-center">
            {NAV_LINKS.map(({ label, targetId }) => (
              <li key={label}>
                <a
                  href={targetId ? `#${targetId}` : "#hero"}
                  className="header-nav-link no-underline"
                  onClick={(e) => { e.preventDefault(); trackNavClick(label, "header", targetId || "hero"); scrollToSection(targetId); }}
                >
                  {label}
                </a>
              </li>
            ))}
            <li>
              <Link
                href="/blog"
                onClick={() => trackNavClick("Writing", "header", "/blog")}
                className="header-nav-link no-underline font-medium"
              >
                Writing
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  )
}
