import { MetadataRoute } from "next";
import { palette } from "@/config/theme";
import { SITE } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.authorName} — ${SITE.role}`,
    short_name: `${SITE.name} Portfolio`,
    description: SITE.tagline,
    start_url: "/",
    display: "standalone",
    background_color: palette.frozenWater,
    theme_color: palette.yaleBlue,
    orientation: "portrait-primary",
    categories: ["portfolio", "developer", "technology"],
    lang: "en-US",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
