import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets a sample/test build live beside the real one, e.g. NEXT_DIST_DIR=.next-sample.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
