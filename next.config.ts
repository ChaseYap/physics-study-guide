import type { NextConfig } from "next";

/*
 * One static build (out/) for both hosts. Netlify serves it at the root;
 * GitHub Pages serves it under /physics-study-guide, which its workflow
 * passes in as PAGES_BASE_PATH (.github/workflows/nextjs.yml). Files from
 * public/ that the code names by path take NEXT_PUBLIC_BASE_PATH in front.
 * No cacheComponents or partialPrefetching: a static export can't use them,
 * and every page here is fixed content built ahead of time anyway.
 */
const basePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: {
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
