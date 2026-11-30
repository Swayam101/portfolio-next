import { ImageResponse } from "next/og";
import { PROJECTS } from "@/data/projects";
import { palette, rgba } from "@/config/theme";

export const alt = "Project";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function Image({ params }: Props) {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);

  if (!project) {
    return new ImageResponse(
      (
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
          Project
        </div>
      ),
    );
  }

  return new ImageResponse(
    (
      <div
        style={{
          background: `linear-gradient(135deg, ${palette.yaleBlue} 0%, ${palette.freshSky} 100%)`,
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
            backgroundImage: `radial-gradient(circle, ${rgba("frozenWater", 0.1)} 2px, transparent 2px)`,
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
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div
              style={{
                fontSize: 24,
                color: palette.paleSky,
                letterSpacing: "0.1em",
                fontWeight: 600,
              }}
            >
              SWAYAM.CYOU
            </div>
            <div
              style={{
                fontSize: 20,
                color: `${rgba("frozenWater", 0.6)}`,
                backgroundColor: `${rgba("yaleBlue", 0.4)}`,
                padding: "8px 20px",
                borderRadius: "6px",
              }}
            >
              PROJECT
            </div>
          </div>

          {/* Title & Description */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 25,
            }}
          >
            <div
              style={{
                fontSize: 90,
                fontWeight: 900,
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
                textShadow: `3px 3px 0px ${rgba("yaleBlue", 0.5)}`,
              }}
            >
              {project.title}
            </div>
            <div
              style={{
                fontSize: 30,
                color: `${rgba("frozenWater", 0.85)}`,
                lineHeight: 1.4,
                maxHeight: 120,
                overflow: "hidden",
              }}
            >
              {project.description}
            </div>
          </div>

          {/* Footer - Tags */}
          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            {project.tags.slice(0, 5).map((tag) => (
              <div
                key={tag}
                style={{
                  fontSize: 18,
                  color: palette.frozenWater,
                  backgroundColor: `${rgba("pacificBlue", 0.2)}`,
                  border: `2px solid ${rgba("pacificBlue", 0.4)}`,
                  padding: "6px 16px",
                  borderRadius: "6px",
                  letterSpacing: "0.05em",
                }}
              >
                {tag}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
