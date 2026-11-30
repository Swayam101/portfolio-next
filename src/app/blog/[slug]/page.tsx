import { notFound } from "next/navigation";
import {
  getPostBySlug,
  getPostSlugs,
  getPostsBySeriesSlug,
} from "@/features/blog/db";
import { BlogPage } from "@/features/blog/components/BlogPage";
import type { Metadata } from "next";
import { PageViewTracker } from "@/features/analytics/components/PageViewTracker";

import { SITE, absoluteUrl } from "@/config/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { articleJsonLd } from "@/lib/seo/jsonLd";

export const revalidate = 300; // 5 minutes

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = await getPostBySlug(slug);
    if (!post) {
      return { title: "Post Not Found" };
    }

    const title = post.seoTitle || `${post.BLOG_TITLE} | ${SITE.name}`;
    const description = post.seoDescription || post.SUBTITLE;

    return {
      title: { absolute: title },
      description,
      openGraph: {
        type: "article",
        title,
        description,
        url: absoluteUrl(`/blog/${slug}`),
        siteName: SITE.name,
        publishedTime: post.publishedAt,
        modifiedTime: post.updatedAt,
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        creator: SITE.twitterHandle,
      },
      alternates: {
        canonical: absoluteUrl(`/blog/${slug}`),
      },
    };
  } catch {
    return { title: "Post Not Found" };
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;

  let post;
  let series = null;
  try {
    post = await getPostBySlug(slug);
  } catch {
    notFound();
  }
  if (!post) notFound();
  if (post.seriesSlug) {
    series = await getPostsBySeriesSlug(post.seriesSlug);
  }


  return (
    <>
      <PageViewTracker slug={slug} title={post.BLOG_TITLE} category="blog_post" listName={post.seriesSlug} />
      <JsonLd
        data={articleJsonLd({
          title: post.BLOG_TITLE,
          description: post.SUBTITLE,
          path: `/blog/${slug}`,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt,
          image: absoluteUrl(`/blog/${slug}/opengraph-image`),
        })}
      />
      <BlogPage post={post} series={series} />
    </>
  );
}
