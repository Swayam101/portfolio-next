"use client";

import { useRef } from "react";
import { PROJECTS } from "@/data/projects";
import { SOCIAL } from "@/config/site";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { usePopIn } from "@/hooks/usePopIn";
import { trackExternalLink } from "@/features/analytics/track";

const TILTS = [-1.5, 1.2, -0.8, 1.5];

export function ProjectsSection() {
  const gridRef = useRef<HTMLDivElement>(null);
  usePopIn(gridRef, { start: "top 80%", stagger: 0.14 });

  return (
    <section id="projects" className="relative w-full overflow-hidden bg-[var(--frozen-water)] py-24 md:py-32 px-6">
      {/* Watermark */}
      <div
        aria-hidden
        className="absolute -right-6 top-10 font-['Bebas_Neue'] text-[30vw] leading-none pointer-events-none select-none"
        style={{ color: "rgba(var(--pacific-blue-rgb),0.1)" }}
      >
        {String(PROJECTS.length).padStart(2, "0")}
      </div>

      <div className="relative max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <SectionTitle eyebrow="04 · My work" lead="Crafts I've" highlight="shipped" />
          <p className="m-0 sn-pro text-lg text-[rgba(var(--yale-blue-rgb),0.75)] max-w-sm md:text-right">
            Real products, real users, real deadlines — each one built and shipped end to end.
          </p>
        </div>

        <div ref={gridRef} className="mt-16 grid gap-12 md:gap-10 md:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((project, i) => (
            <div key={project.id} data-pop>
              <ProjectCard project={project} index={i} tilt={TILTS[i % TILTS.length]} />
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-5">
          <a
            href={SOCIAL.github}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackExternalLink("github_repos", SOCIAL.github, "projects")}
            className="chunky-btn chunky-btn--light px-7 py-3 text-xl">
            Every repo on GitHub ↗
          </a>
          <span className="sn-pro text-[rgba(var(--yale-blue-rgb),0.7)]">More cooking in the lab 🧪</span>
        </div>
      </div>
    </section>
  );
}
