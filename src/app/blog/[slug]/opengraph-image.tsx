import { ImageResponse } from "next/og";
import { getPostBySlug } from "@/features/blog/db";
import { palette, rgba } from "@/config/theme";
import { SITE, absoluteUrl } from "@/config/site";

export const alt = `${SITE.name} — blog post`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

/** Satori (next/og) can only draw PNG, JPEG and GIF — WebP/AVIF would render blank. */
const DRAWABLE = ["image/png", "image/jpeg", "image/gif"];

/** Fetches the custom image and returns it as a data URL, or null to fall back to the generated card. */
async function loadCustomImage(ogImage: string): Promise<string | null> {
  try {
    const url = ogImage.startsWith("/") ? absoluteUrl(ogImage) : ogImage;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    const type = res.headers.get("content-type")?.split(";")[0] ?? "";
    if (!res.ok || !DRAWABLE.includes(type)) return null;
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function Image({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return new ImageResponse(
      <div
        style={{
          fontSize: 60,
          background: palette.yaleBlue,
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: palette.frozenWater,
        }}
      >
        Blog Post
      </div>
    );
  }

  const title = post.seoTitle || post.BLOG_TITLE;
  const description = post.seoDescription || post.SUBTITLE;
  // `date` is free text ("June 2025") — show it as written.
  const dateStr = post.date || "Blog Post";

  // A custom OG image set in the admin wins over the generated card — if the renderer can draw it.
  const custom = post.ogImage ? await loadCustomImage(post.ogImage) : null;
  if (custom) {
    return new ImageResponse(
      <img src={custom} alt="" width={size.width} height={size.height} style={{ objectFit: "cover" }} />,
      size
    );
  }

  return new ImageResponse(
    (
      <div
        style={{
          background: `linear-gradient(135deg, ${palette.yaleBlue} 0%, ${palette.pacificBlue} 100%)`,
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "60px",
          color: palette.frozenWater,
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Background pattern */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              `radial-gradient(circle, ${rgba("frozenWater", 0.1)} 2px, transparent 2px)`,
            backgroundSize: "40px 40px",
          }}
        />

        {/* Content */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            height: "100%",
            zIndex: 1,
          }}
        >
          {/* Header */}
          <div
            style={{
              fontSize: 24,
              color: palette.paleSky,
              letterSpacing: "0.1em",
              fontWeight: 600,
            }}
          >
            {SITE.domain.toUpperCase()}
          </div>

          {/* Title */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            <div
              style={{
                fontSize: 70,
                fontWeight: 900,
                lineHeight: 1.1,
                maxHeight: 280,
                overflow: "hidden",
                textShadow: `2px 2px 0px ${rgba("yaleBlue", 0.5)}`,
              }}
            >
              {title}
            </div>
            {description && (
              <div
                style={{
                  fontSize: 28,
                  color: `${rgba("frozenWater", 0.8)}`,
                  lineHeight: 1.4,
                  maxHeight: 100,
                  overflow: "hidden",
                }}
              >
                {description}
              </div>
            )}
          </div>

          {/* Footer */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div
              style={{
                fontSize: 22,
                color: `${rgba("frozenWater", 0.6)}`,
              }}
            >
              {dateStr}
            </div>
            <div
              style={{
                fontSize: 22,
                color: `${rgba("frozenWater", 0.6)}`,
                backgroundColor: `${rgba("yaleBlue", 0.4)}`,
                padding: "8px 20px",
                borderRadius: "6px",
              }}
            >
              Blog
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
