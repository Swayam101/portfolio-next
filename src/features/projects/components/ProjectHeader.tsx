import Link from "next/link";
import { SITE } from "@/config/site";

export function ProjectHeader() {
  return (
    <header
      className="sticky top-0 z-50 backdrop-blur-sm border-b border-[rgba(var(--pacific-blue-rgb),0.18)]"
      style={{ backgroundColor: "rgba(var(--frozen-water-rgb),0.92)" }}
    >
      <div className="max-w-5xl mx-auto flex items-center justify-between px-6 py-[0.9rem]">
        <Link
          href="/"
          className="font-['Bebas_Neue'] text-xl tracking-[0.14em] text-[var(--yale-blue)] no-underline hover:text-[var(--pacific-blue)] transition-colors"
        >
          {SITE.name}
        </Link>
        <Link
          href="/#projects"
          className="sn-pro text-sm text-[var(--yale-blue)]/60 no-underline hover:text-[var(--yale-blue)] hover:underline transition-colors"
        >
          ← Back to Projects
        </Link>
      </div>
    </header>
  );
}
