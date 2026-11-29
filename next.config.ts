import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // lets a production build run alongside `next dev` (e.g. NEXT_DIST_DIR=.next-build)
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: { formats: ["image/avif", "image/webp"] },
  experimental: { optimizePackageImports: ["lucide-react", "motion"] },
};

export default nextConfig;
