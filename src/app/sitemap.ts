import type { MetadataRoute } from "next";
import { PROJECTS } from "@/data/projects";
import { getSitemapPosts } from "@/features/blog/db";
import { absoluteUrl } from "@/config/site";


export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = PROJECTS.map((p) => ({
    url: absoluteUrl(`/projects/${p.slug}`),
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const blogPosts = (await getSitemapPosts()).map(({ slug, updatedAt }) => ({
    url: absoluteUrl(`/blog/${slug}`),
    lastModified: updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  return [
    {
      url: absoluteUrl(),
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1.0,
    },
    {
      url: absoluteUrl("/blog"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...blogPosts,
    ...projects,
  ];
}
