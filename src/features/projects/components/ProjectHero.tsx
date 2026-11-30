import Link from "next/link";
import type { Project } from "@/data/projects";
import { TrackedExternalLink } from "@/features/analytics/components/TrackedExternalLink";
import { ProjectScreenshot } from "./ProjectScreenshot";

export function ProjectHero({ project, indexLabel }: { project: Project; indexLabel: string }) {
  return (
    <div className="max-w-5xl mx-auto relative overflow-hidden px-6 pt-14 pb-10 sm:pt-18 sm:pb-14">
      {/* Giant watermark project number */}
      <div
        aria-hidden
        className="absolute top-0 right-0 font-['Bebas_Neue'] select-none pointer-events-none leading-none text-[var(--pacific-blue)]"
        style={{
          fontSize: "clamp(6rem, 18vw, 14rem)",
          opacity: 0.05,
          letterSpacing: "-0.04em",
          lineHeight: 0.85,
        }}
      >
        {indexLabel}
      </div>

      {/* Breadcrumb */}
      <div className="pfu mb-8" style={{ animationDelay: "0.05s" }}>
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-[0.45rem] sn-pro" style={{ fontSize: "0.82rem" }}>
            <li>
              <Link
                href="/"
                className="text-[var(--pacific-blue)] hover:underline transition-colors"
              >
                Home
              </Link>
            </li>
            <li className="text-[var(--yale-blue)]/35" aria-hidden>
              /
            </li>
            <li className="text-[var(--yale-blue)]/60">{project.title}</li>
          </ol>
        </nav>
      </div>

      {/* Two-column layout: left = info, right = screenshot */}
      <div className="flex flex-col lg:flex-row lg:items-start gap-10 lg:gap-14">
        {/* ── LEFT: Title, meta, description, tags ─────────────── */}
        <div className="flex-1 min-w-0">
          {/* Title */}
          <h1
            className="pfu font-['Bebas_Neue'] leading-[0.9] text-[var(--yale-blue)] m-0"
            style={{
              fontSize: "clamp(3.2rem, 8.5vw, 7rem)",
              letterSpacing: "0.04em",
              animationDelay: "0.14s",
            }}
          >
            {project.title}
          </h1>

          {/* Animated divider + year */}
          <div className="flex items-center gap-4 mt-4 mb-7">
            <div
              className="pdl"
              style={{
                flex: 1,
                height: "1.5px",
                background:
                  "linear-gradient(90deg, var(--yale-blue), rgba(var(--pacific-blue-rgb),0.28))",
                animationDelay: "0.3s",
              }}
            />
            <span
              className="pfu font-['Lora'] italic shrink-0 text-[var(--fresh-sky)]"
              style={{ fontSize: "0.85rem", animationDelay: "0.52s" }}
            >
              {project.year}
            </span>
          </div>

          {/* Description */}
          <p
            className="pfu sn-pro text-[var(--yale-blue)]/78 leading-[1.82] m-0 mb-7"
            style={{ fontSize: "1.05rem", animationDelay: "0.26s" }}
          >
            {project.description}
          </p>

          {/* Tags */}
          <div className="pfu flex flex-wrap gap-[0.4rem]" style={{ animationDelay: "0.38s" }}>
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="font-['Bebas_Neue'] text-[0.72rem] tracking-[0.14em] px-3 py-[0.28rem] rounded-[2px]
                      border-[1.5px] border-[rgba(var(--pacific-blue-rgb),0.38)]
                      text-[var(--yale-blue)] bg-[rgba(var(--pacific-blue-rgb),0.07)]
                      hover:border-[var(--pacific-blue)] hover:bg-[rgba(var(--pacific-blue-rgb),0.14)]
                      transition-all duration-200 cursor-default"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* ── RIGHT: Screenshot + action links ─────────────────── */}
        <div className="pfu w-full lg:w-[50%] shrink-0" style={{ animationDelay: "0.44s" }}>
          <ProjectScreenshot project={project} />

          {/* Action links below the mockup */}
          <div className="flex items-center gap-4 mt-4">
            {project.link && (
              <TrackedExternalLink
                href={project.link}
                itemId="live_demo"
                className="flex-1 text-center font-['Bebas_Neue'] tracking-[0.16em] no-underline transition-all duration-200
                      border-[1.5px] border-[var(--yale-blue)] text-[var(--yale-blue)]
                      hover:bg-[var(--yale-blue)] hover:text-[var(--frozen-water)]
                      rounded-[3px] py-[0.5rem]"
                style={{ fontSize: "0.82rem" }}
              >
                View Live ↗
              </TrackedExternalLink>
            )}
            {project.repo && (
              <TrackedExternalLink
                href={project.repo}
                itemId="repo"
                className="flex-1 text-center font-['Bebas_Neue'] tracking-[0.16em] no-underline transition-all duration-200
                      border-[1.5px] border-[var(--fresh-sky)] text-[var(--fresh-sky)]
                      hover:bg-[var(--fresh-sky)] hover:text-[var(--yale-blue)]
                      rounded-[3px] py-[0.5rem]"
                style={{ fontSize: "0.82rem" }}
              >
                View Repo ↗
              </TrackedExternalLink>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
