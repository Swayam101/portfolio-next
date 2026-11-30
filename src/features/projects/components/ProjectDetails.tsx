import type { Project } from "@/data/projects";
import { SectionHeading } from "./SectionHeading";

/** Overview / brief / approach / tech-stack sections; each renders only if present. */
export function ProjectDetails({ project }: { project: Project }) {
  return (
    <div className="max-w-3xl mx-auto px-6 pb-16">
      <div className="max-w-3xl mx-auto px-6 pb-16">
        {/* Rule between hero and body */}
        <div
          className="pdl mb-16"
          style={{
            height: "1px",
            background: "rgba(var(--pacific-blue-rgb),0.18)",
            animationDelay: "0.5s",
          }}
        />

        <div className="space-y-16">
          {/* 01 — Overview */}
          {project.overview && (
            <section className="pfu" style={{ animationDelay: "0.58s" }}>
              <SectionHeading num="01" label="Overview" />
              <p
                className="sn-pro text-[var(--yale-blue)]/80 leading-[1.9] m-0"
                style={{ fontSize: "1rem" }}
              >
                {project.overview}
              </p>
            </section>
          )}

          {/* 02 — Brief & Challenge */}
          {project.brief && (
            <section className="pfu" style={{ animationDelay: "0.7s" }}>
              <SectionHeading num="02" label="Brief & Challenge" />
              <div
                className="rounded-r-[4px] px-6 py-5"
                style={{
                  borderLeft: "3px solid var(--pacific-blue)",
                  background: "rgba(var(--pacific-blue-rgb),0.06)",
                }}
              >
                <div
                  className="font-['Bebas_Neue'] text-[var(--pacific-blue)] mb-3"
                  style={{ fontSize: "0.68rem", letterSpacing: "0.24em" }}
                >
                  CLIENT BRIEF
                </div>
                <p
                  className="sn-pro text-[var(--yale-blue)]/80 leading-[1.9] m-0"
                  style={{ fontSize: "1rem" }}
                >
                  {project.brief}
                </p>
              </div>
            </section>
          )}

          {/* 03 — Approach & Decisions */}
          {project.response && (
            <section className="pfu" style={{ animationDelay: "0.82s" }}>
              <SectionHeading num="03" label="Approach & Decisions" />
              <div
                className="pl-5 py-[0.15rem]"
                style={{
                  borderLeft: "2px solid rgba(var(--pacific-blue-rgb),0.32)",
                }}
              >
                <p
                  className="sn-pro text-[var(--yale-blue)]/80 leading-[1.9] m-0"
                  style={{ fontSize: "1rem" }}
                >
                  {project.response}
                </p>
              </div>
            </section>
          )}

          {/* 04 — Tech Stack */}
          {project.specs && (
            <section className="pfu" style={{ animationDelay: "0.94s" }}>
              <SectionHeading num="04" label="Tech Stack" />
              <div className="flex flex-wrap gap-[0.4rem] mb-4">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-['Bebas_Neue'] text-[0.72rem] tracking-[0.14em] px-3 py-[0.28rem] rounded-[2px]
                        border-[1.5px] border-[rgba(var(--pacific-blue-rgb),0.38)]
                        text-[var(--yale-blue)] bg-[rgba(var(--pacific-blue-rgb),0.07)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p className="sn-pro text-[var(--yale-blue)]/45 m-0" style={{ fontSize: "0.84rem" }}>
                {project.specs}
              </p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
