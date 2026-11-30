import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PROJECTS } from "@/data/projects";
import { PageViewTracker } from "@/features/analytics/components/PageViewTracker";
import { SITE, absoluteUrl } from "@/config/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/seo/jsonLd";
import { ProjectHeader } from "@/features/projects/components/ProjectHeader";
import { ProjectHero } from "@/features/projects/components/ProjectHero";
import { ProjectDetails } from "@/features/projects/components/ProjectDetails";
import { ProjectFooter } from "@/features/projects/components/ProjectFooter";

import "../project.css";

export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) return { title: "Project Not Found" };

  const title = `${project.title} — Full-Stack Project`;
  const description =
    project.overview?.slice(0, 155) ||
    project.description.slice(0, 155) ||
    `${project.title} — A full-stack project by ${SITE.authorName}.`;

  return {
    title,
    description,
    openGraph: {
      title: `${title} | ${SITE.name}`,
      description,
      url: absoluteUrl(`/projects/${project.slug}`),
      siteName: SITE.name,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE.name}`,
      description,
    },
    alternates: {
      canonical: absoluteUrl(`/projects/${project.slug}`),
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const projectIndex = PROJECTS.findIndex((p) => p.slug === slug);
  const project = PROJECTS[projectIndex];
  if (!project) notFound();

  const indexLabel = String(projectIndex + 1).padStart(2, "0");
  const relatedProjects = PROJECTS.filter((p) => p.slug !== project.slug).slice(0, 2);

  return (
    <>
      <PageViewTracker slug={project.slug} title={project.title} category="project" />
      <JsonLd
        data={articleJsonLd({
          title: project.title,
          description: project.description,
          path: `/projects/${project.slug}`,
          datePublished: project.year,
        })}
      />
      <JsonLd data={breadcrumbJsonLd([[project.title, `/projects/${project.slug}`]])} />

      <div className="min-h-screen bg-[var(--frozen-water)]">
        <ProjectHeader />
        <ProjectHero project={project} indexLabel={indexLabel} />
        <ProjectDetails project={project} />
        <ProjectFooter relatedProjects={relatedProjects} />
      </div>
    </>
  );
}
