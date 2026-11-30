"use client";

import type { CSSProperties, ReactNode } from "react";
import { trackExternalLink } from "@/features/analytics/track";

interface Props {
  href: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  itemId: string;
}

export function TrackedExternalLink({ href, children, className, style, itemId }: Props) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackExternalLink(itemId, href)}
      className={className}
      style={style}
    >
      {children}
    </a>
  );
}
