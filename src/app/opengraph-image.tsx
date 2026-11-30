import { ImageResponse } from "next/og";
import { palette, rgba } from "@/config/theme";
import { SITE } from "@/config/site";

// Image metadata
export const alt = `${SITE.authorName} — ${SITE.role} in ${SITE.location.city}`;
export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

// Image generation
export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 128,
          background: `linear-gradient(135deg, ${palette.yaleBlue} 0%, ${palette.pacificBlue} 100%)`,
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: palette.frozenWater,
          fontFamily: "sans-serif",
          padding: "60px",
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
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            zIndex: 1,
          }}
        >
          <div
            style={{
              fontSize: 80,
              fontWeight: 900,
              letterSpacing: "-0.02em",
              marginBottom: 20,
              textShadow: `2px 2px 0px ${rgba("yaleBlue", 0.5)}`,
            }}
          >
            SWAYAM
          </div>
          <div
            style={{
              fontSize: 36,
              fontWeight: 400,
              color: palette.paleSky,
              letterSpacing: "0.05em",
              marginBottom: 30,
            }}
          >
            Website & App Developer · Indore
          </div>
          <div
            style={{
              fontSize: 24,
              fontWeight: 300,
              color: `${rgba("frozenWater", 0.8)}`,
              maxWidth: 800,
              lineHeight: 1.4,
            }}
          >
            Helping businesses go online — websites, apps, SEO, GEO &amp; AEO
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            position: "absolute",
            bottom: 40,
            fontSize: 22,
            color: `${rgba("frozenWater", 0.6)}`,
            letterSpacing: "0.1em",
          }}
        >
          {SITE.domain}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
