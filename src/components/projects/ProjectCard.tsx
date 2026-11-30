"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/data/projects";
import { useScramble } from "@/hooks/useScramble";
import { TrackedExternalLink } from "@/features/analytics/components/TrackedExternalLink";
import { trackCaseStudyClick } from "@/features/analytics/track";

const hostname = (url?: string) => {
  try {
    return url ? new URL(url).hostname : "localhost";
  } catch {
    return "localhost";
  }
};

export function ProjectCard({ project, index, tilt }: { project: Project; index: number; tilt: number }) {
  const [hovered, setHovered] = useState(false);
  const title = useScramble(project.title, hovered);
  const openCaseStudy = () => trackCaseStudyClick(project.slug, project.title);

  return (
    <article
      className="sticker sticker-hover relative flex flex-col h-full bg-[var(--pale-sky)]"
      style={{ ["--tilt" as string]: `${tilt}deg` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Number badge */}
      <span className="absolute -top-5 -left-4 z-10 grid place-items-center w-14 h-14 rounded-full bg-[var(--yale-blue)] text-[var(--pale-sky)] border-[2.5px] border-[var(--pale-sky)] font-['Bebas_Neue'] text-2xl shadow-[3px_3px_0_var(--pacific-blue)] -rotate-12">
        {String(index + 1).padStart(2, "0")}
      </span>

      {/* Browser-framed screenshot */}
      <Link href={`/projects/${project.slug}`} onClick={openCaseStudy} className="block m-3 mb-0 rounded-xl overflow-hidden border-[2.5px] border-[var(--yale-blue)] bg-white no-underline" tabIndex={-1} aria-hidden>
        <div className="flex items-center gap-1.5 px-3 py-2 bg-[var(--yale-blue)]">
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--danger)]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--gold)]" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span className="ml-2 truncate font-mono text-[11px] text-[var(--pale-sky)]/80">{hostname(project.link)}</span>
        </div>
        <div className="relative aspect-[16/10] bg-[var(--frozen-water)]">
          {project.image ? (
            <Image
              src={project.image}
              alt={`${project.title} screenshot`}
              fill
              sizes="(max-width: 768px) 92vw, (max-width: 1024px) 45vw, 30vw"
              className="object-cover object-top transition-transform duration-500 ease-out"
              style={{ transform: hovered ? "scale(1.06)" : "scale(1)" }}
            />
          ) : (
            <span className="absolute inset-0 grid place-items-center text-4xl">🛠️</span>
          )}
        </div>
      </Link>

      <div className="flex flex-col gap-3 p-5 pt-4 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="m-0 font-['Bebas_Neue'] tracking-[0.04em] leading-none text-[var(--yale-blue)] text-[2.4rem]">
            {title}
          </h3>
          <span className="shrink-0 rounded-full border-2 border-[var(--yale-blue)] px-2.5 py-0.5 font-['Bebas_Neue'] tracking-[0.12em] text-sm text-[var(--yale-blue)]">
            {project.year}
          </span>
        </div>
        <p className="m-0 sn-pro text-[0.95rem] leading-relaxed text-[rgba(var(--yale-blue-rgb),0.8)] line-clamp-3">
          {project.description}
        </p>
        <ul className="flex flex-wrap gap-1.5 m-0 p-0 list-none">
          {project.tags.slice(0, 4).map((tag) => (
            <li
              key={tag}
              className="font-['Bebas_Neue'] tracking-[0.12em] text-[0.8rem] px-2.5 py-0.5 rounded-full bg-[var(--frozen-water)] border-2 border-[rgba(var(--yale-blue-rgb),0.35)] text-[var(--yale-blue)]"
            >
              {tag}
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-3 flex items-center gap-4">
          <Link href={`/projects/${project.slug}`} onClick={openCaseStudy} className="chunky-btn chunky-btn--dark px-5 py-2.5 text-lg">
            Case study →
          </Link>
          {project.link && (
            <TrackedExternalLink
              href={project.link}
              itemId={`live_${project.slug}`}
              className="sn-pro font-semibold text-[var(--yale-blue)] underline decoration-2 decoration-[var(--pacific-blue)] underline-offset-4 hover:text-[var(--fresh-sky)]"
            >
              Live ↗
            </TrackedExternalLink>
          )}
        </div>
      </div>
    </article>
  );
}
