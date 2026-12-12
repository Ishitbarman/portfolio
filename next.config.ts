import type { NextConfig } from "next";

// Fully static site (deployed on Vercel). Cache Components / Partial Prefetching
// are not supported with `output: 'export'`, so they stay off.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: false,
  images: { unoptimized: true },
  reactStrictMode: true,
  turbopack: {
    // A stray package-lock.json in the home folder would otherwise be picked as the root.
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
