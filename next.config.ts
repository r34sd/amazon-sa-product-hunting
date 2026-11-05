import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // experimental.agentFeedback removed: it makes `next dev` rewrite AGENTS.md (Phase 0 audit R5).
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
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
