import Link from "next/link";
import type { Project } from "@/data/projects";

export function ProjectFooter({ relatedProjects }: { relatedProjects: Project[] }) {
  return (
    <footer
      className="max-w-3xl mx-auto px-6 pb-16"
      style={{
        borderTop: "1px solid rgba(var(--pacific-blue-rgb),0.2)",
        paddingTop: "2.5rem",
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div className="flex flex-wrap gap-4 items-center">
          <Link
            href="/#projects"
            className="sn-pro font-medium text-[var(--yale-blue)] no-underline hover:text-[var(--pacific-blue)] hover:underline transition-colors"
          >
            ← All Projects
          </Link>
          <span className="text-[var(--pacific-blue)]/35">·</span>
          <Link
            href="/#contact"
            className="sn-pro font-medium text-[var(--yale-blue)] no-underline hover:text-[var(--pacific-blue)] hover:underline transition-colors"
          >
            Get in touch →
          </Link>
        </div>

        {relatedProjects.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="sn-pro text-[var(--pacific-blue)]/65" style={{ fontSize: "0.82rem" }}>
              More work:
            </span>
            {relatedProjects.map((p, i) => (
              <span key={p.slug}>
                <Link
                  href={`/projects/${p.slug}`}
                  className="sn-pro text-[var(--yale-blue)] no-underline hover:underline"
                >
                  {p.title}
                </Link>
                {i < relatedProjects.length - 1 && (
                  <span className="text-[var(--pacific-blue)]/35 mx-1">,</span>
                )}
              </span>
            ))}
          </div>
        )}
      </div>
    </footer>
  );
}
