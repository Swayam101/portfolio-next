import Image from "next/image";
import type { Project } from "@/data/projects";

export function ProjectScreenshot({ project }: { project: Pick<Project, "title" | "image"> }) {
  return project.image ? (
    <div
      className="w-full overflow-hidden rounded-[6px]"
      style={{
        border: "1px solid rgba(var(--pacific-blue-rgb), 0.22)",
        boxShadow:
          "0 8px 32px rgba(var(--yale-blue-rgb), 0.12), 0 2px 6px rgba(var(--yale-blue-rgb), 0.06)",
      }}
    >
      <div className="relative w-full" style={{ aspectRatio: "16/10" }}>
        <Image
          src={project.image}
          alt={`${project.title} — project screenshot`}
          fill
          className="object-cover object-top"
          sizes="(max-width: 1024px) 100vw, 50vw"
        />
      </div>
    </div>
  ) : (
    <div
      className="w-full overflow-hidden rounded-[6px] flex flex-col items-center justify-center gap-3"
      style={{
        aspectRatio: "16/10",
        border: "1px solid rgba(var(--pacific-blue-rgb), 0.22)",
        background:
          "repeating-linear-gradient(45deg, rgba(var(--pacific-blue-rgb),0.03) 0px, rgba(var(--pacific-blue-rgb),0.03) 1px, transparent 1px, transparent 12px)",
        backgroundColor: "rgba(var(--pacific-blue-rgb), 0.04)",
      }}
    >
      <svg
        width="36"
        height="36"
        viewBox="0 0 24 24"
        fill="none"
        style={{ opacity: 0.22, color: "var(--yale-blue)" }}
      >
        <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M21 15l-5-5L5 21"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className="font-['Bebas_Neue'] text-[var(--yale-blue)]/25 tracking-[0.3em]"
        style={{ fontSize: "0.72rem" }}
      >
        SCREENSHOT COMING SOON
      </span>
    </div>
  );
}
